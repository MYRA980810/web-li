import Image from 'next/image'
import { fallbackGradient } from '@/lib/visualFallbacks'
import { formatDuration, formatShortDate, formatViewCount } from '../_lib/sellerProfileFormat'
import type { SellerPastLiveView } from '../_lib/sellerProfileView'

export type PastLiveCardProps = {
  live: SellerPastLiveView
}

// TODO: link to the replay once the backend exposes VOD playback for past lives.
export function PastLiveCard({ live }: PastLiveCardProps) {
  return (
    <article
      className="relative aspect-[3/4] w-[148px] shrink-0 snap-start overflow-hidden rounded-2xl border border-(--line)"
      style={{ background: fallbackGradient(live.id) }}
    >
      {live.coverUrl && <Image src={live.coverUrl} alt={live.title} fill sizes="148px" className="object-cover" />}
      <div className="seller-profile-cover-scrim absolute inset-0" />
      <span className="buyer-lives-viewers absolute top-2 right-2">{formatDuration(live.durationMinutes)}</span>
      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-0.5 p-2.5">
        <p className="font-display font-bold text-[13px] leading-snug text-(--ink-0) line-clamp-2">{live.title}</p>
        <p className="text-[11px] text-(--ink-2)">
          {formatShortDate(live.startedAt)} · {formatViewCount(live.viewCount)}
        </p>
      </div>
    </article>
  )
}
