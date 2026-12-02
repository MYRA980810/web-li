'use client'

import { useCallback, useRef, useState } from 'react'
import { followSeller, unfollowSeller } from '@/lib/sellerFollowActions'

export type SellerFollowState = {
  following: boolean
  followerCount: number
  pending: boolean
  error: string | null
  toggleFollow: () => void
}

/** Optimistic follow/unfollow of the live's seller account; reverts on any
 * failure (including 422 CANNOT_FOLLOW_SELF), keeping the server message. */
export function useSellerFollow(sellerId: string, initialFollowing: boolean, initialCount: number): SellerFollowState {
  const [following, setFollowing] = useState(initialFollowing)
  const [followerCount, setFollowerCount] = useState(initialCount)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const pendingRef = useRef(false)

  const toggleFollow = useCallback(() => {
    if (pendingRef.current) return
    pendingRef.current = true
    const next = !following
    setFollowing(next)
    setFollowerCount((c) => Math.max(0, c + (next ? 1 : -1)))
    setPending(true)
    setError(null)

    const revert = (message: string) => {
      setFollowing(!next)
      setFollowerCount((c) => Math.max(0, c + (next ? -1 : 1)))
      setError(message)
    }

    void (next ? followSeller(sellerId) : unfollowSeller(sellerId))
      .then((result) => {
        if (!result.ok) revert(result.error)
      })
      .catch(() => revert('No se pudo conectar con el servidor'))
      .finally(() => {
        pendingRef.current = false
        setPending(false)
      })
  }, [following, sellerId])

  return { following, followerCount, pending, error, toggleFollow }
}
