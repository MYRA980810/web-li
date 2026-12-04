import { upcomingDateParts } from '../_lib/sellerProfileFormat'
import type { SellerUpcomingLiveView } from '../_lib/sellerProfileView'

export type UpcomingLiveCardProps = {
  live: SellerUpcomingLiveView
}

// No reminder control here: the seller profile has no reminder wiring yet, so
// it shows the next live without a fake "notify me" toggle.
export function UpcomingLiveCard({ live }: UpcomingLiveCardProps) {
  const { day, month, time } = upcomingDateParts(live.scheduledAt)

  return (
    <article className="seller-profile-upcoming-card flex items-center gap-4 px-4 py-3.5">
      <div className="flex w-11 shrink-0 flex-col items-center leading-none">
        <span className="font-display font-extrabold text-[26px] text-(--ink-0)">{day}</span>
        <span className="mt-1 font-mono text-[11px] font-bold tracking-[0.14em] text-brand-300">{month}</span>
      </div>
      <span className="w-px self-stretch bg-(--line-strong)" aria-hidden="true" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-(--teal-400)">
          Próximo live · {time}
        </span>
        <span className="font-display font-bold text-[16px] leading-snug text-(--ink-0) line-clamp-2">{live.title}</span>
      </div>
    </article>
  )
}
