'use client'

import { useMemo } from 'react'
import Image from 'next/image'
import { fallbackGradient } from '@/lib/visualFallbacks'
import { groupLivesByMonth } from '../_lib/groupLivesByMonth'
import { formatDuration, formatShortDate, formatViewCount } from '../_lib/sellerProfileFormat'
import type { SellerPastLiveView } from '../_lib/sellerProfileView'
import { SellerSheet } from './SellerSheet'

export type PastLivesSheetProps = {
  sellerName: string
  livesCount: number
  lives: SellerPastLiveView[]
  onClose: () => void
}

function PastLiveRow({ live }: { live: SellerPastLiveView }) {
  return (
    <li className="flex items-center gap-3 rounded-2xl border border-(--line) bg-white/[0.03] p-2.5">
      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl" style={{ background: fallbackGradient(live.id) }}>
        {live.coverUrl && <Image src={live.coverUrl} alt="" fill sizes="56px" className="object-cover" />}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="font-display font-bold text-[14px] text-(--ink-0) truncate">{live.title}</p>
        <p className="text-[12px] text-(--ink-3)">
          {formatShortDate(live.startedAt)} · {formatViewCount(live.viewCount)}
        </p>
      </div>
      <span className="shrink-0 font-mono text-[12px] text-(--ink-3)">{formatDuration(live.durationMinutes)}</span>
    </li>
  )
}

export function PastLivesSheet({ sellerName, livesCount, lives, onClose }: PastLivesSheetProps) {
  const groups = useMemo(() => groupLivesByMonth(lives), [lives])

  return (
    <SellerSheet title={`Lives realizados · ${livesCount}`} subtitle={sellerName} onClose={onClose}>
      {groups.map((group) => (
        <section key={group.key} className="flex flex-col gap-2.5" aria-label={group.label}>
          <div className="flex items-baseline justify-between">
            <h3 className="font-display font-bold text-[15px] text-(--ink-0)">{group.label}</h3>
            <span className="text-[12px] text-(--ink-3)">{group.countLabel}</span>
          </div>
          <ul className="flex flex-col gap-2">
            {group.lives.map((live) => (
              <PastLiveRow key={live.id} live={live} />
            ))}
          </ul>
        </section>
      ))}
    </SellerSheet>
  )
}
