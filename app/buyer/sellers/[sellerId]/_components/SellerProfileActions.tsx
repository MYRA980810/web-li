'use client'

import { useState, type ReactNode } from 'react'
import { useSellerFollow, type SellerFollowState } from '@/hooks/useSellerFollow'
import { buildSellerStats, type SellerStatsInput } from '../_lib/sellerStats'
import type { SellerFollowView, SellerUpcomingLiveView } from '../_lib/sellerProfileView'
import { SellerStats } from './SellerStats'
import { UpcomingLiveCard } from './UpcomingLiveCard'

export type SellerProfileActionsProps = {
  sellerId: string
  /** Server-known stats; the follower count is replaced by the live Follow count. */
  stats: SellerStatsInput
  /** Null hides Follow (unknown status/count, or the viewer is this seller). */
  follow: SellerFollowView | null
  upcomingLive: SellerUpcomingLiveView | null
}

type FollowSlotProps = {
  sellerId: string
  follow: SellerFollowView
  children: (follow: SellerFollowState) => ReactNode
}

/** Hooks can't be conditional, so the follow state lives in a child that only
 * mounts when Follow is available. */
function FollowSlot({ sellerId, follow, children }: FollowSlotProps) {
  const state = useSellerFollow(sellerId, follow.following, follow.followerCount)
  return <>{children(state)}</>
}

function FollowButton({ follow }: { follow: SellerFollowState }) {
  return (
    <button
      type="button"
      onClick={follow.toggleFollow}
      disabled={follow.pending}
      aria-pressed={follow.following}
      className={`${follow.following ? 'buyer-message-btn' : 'buyer-follow-btn'} flex-1 min-h-12`}
    >
      {follow.following ? 'Siguiendo ✓' : 'Seguir'}
    </button>
  )
}

// MOCK: the "next live" reminder is a local-only toggle until lives by seller
// (and their reminders) are wired. TODO(backend PR E): use the real upcoming live.
export function SellerProfileActions({ sellerId, stats, follow, upcomingLive }: SellerProfileActionsProps) {
  const [reminded, setReminded] = useState(false)
  const toggleReminder = () => setReminded((v) => !v)

  const layout = (followersCount: number | null, followState: SellerFollowState | null) => (
    <div className="flex flex-col gap-4">
      <SellerStats items={buildSellerStats({ ...stats, followersCount })} />

      {(followState || upcomingLive) && (
        <div className="flex gap-3">
          {followState && <FollowButton follow={followState} />}
          {upcomingLive && (
            <button
              type="button"
              onClick={toggleReminder}
              aria-pressed={reminded}
              className={`buyer-message-btn seller-profile-notify-btn flex-1 min-h-12${reminded ? ' active' : ''}`}
            >
              {reminded ? 'Te avisaremos ✓' : 'Avisarme del próximo'}
            </button>
          )}
        </div>
      )}

      {followState?.error && (
        <p role="alert" className="text-[12px] text-(--ink-3)">
          {followState.error}
        </p>
      )}

      {upcomingLive && <UpcomingLiveCard live={upcomingLive} reminded={reminded} onToggleReminder={toggleReminder} />}
    </div>
  )

  if (!follow) return layout(stats.followersCount, null)

  return (
    <FollowSlot sellerId={sellerId} follow={follow}>
      {(state) => layout(state.followerCount, state)}
    </FollowSlot>
  )
}
