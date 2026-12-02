'use client'

import { useState } from 'react'
import type { SellerUpcomingLiveView } from '../_lib/sellerProfileView'
import { UpcomingLiveCard } from './UpcomingLiveCard'

export type SellerProfileActionsProps = {
  upcomingLive: SellerUpcomingLiveView | null
}

// MOCK: follow and "next live" reminder are local-only toggles until the
// buyer-facing seller follow / reminder endpoints exist.
export function SellerProfileActions({ upcomingLive }: SellerProfileActionsProps) {
  const [following, setFollowing] = useState(false)
  const [reminded, setReminded] = useState(false)

  const toggleReminder = () => setReminded((v) => !v)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => setFollowing((v) => !v)}
          aria-pressed={following}
          className={`${following ? 'buyer-message-btn' : 'buyer-follow-btn'} flex-1 min-h-12`}
        >
          {following ? 'Siguiendo ✓' : 'Seguir'}
        </button>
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

      {upcomingLive && <UpcomingLiveCard live={upcomingLive} reminded={reminded} onToggleReminder={toggleReminder} />}
    </div>
  )
}
