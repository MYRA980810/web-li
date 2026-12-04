import { fallbackGradient } from '@/lib/visualFallbacks'
import { formatRelativeDays } from '../_lib/sellerProfileFormat'
import type { SellerReviewView } from '../_lib/sellerProfileView'
import { StarRow } from './SellerProfileIcons'

export type ReviewCardProps = {
  review: SellerReviewView
  /** Injected "now" (epoch ms) so server and client render the same relative date. */
  now: number
}

export function ReviewCard({ review, now }: ReviewCardProps) {
  const initial = review.authorName.trim().charAt(0).toUpperCase() || '?'

  return (
    <article className="buyer-checkout-result-card">
      <div className="flex items-center gap-3">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display font-extrabold text-[15px] text-white"
          style={{ background: fallbackGradient(review.id) }}
          aria-hidden="true"
        >
          {initial}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[14px] font-bold text-(--ink-0) truncate">{review.authorName}</span>
            <span className="shrink-0 text-[11px] text-(--ink-3)">{formatRelativeDays(review.createdAt, now)}</span>
          </div>
          <StarRow rating={review.rating} />
        </div>
      </div>
      {review.comment && <p className="text-[13px] leading-relaxed text-(--ink-2)">{review.comment}</p>}
      {review.purchasedInLiveTitle && (
        <p className="text-[12px] font-semibold text-brand-300 truncate">Comprado en el live: {review.purchasedInLiveTitle}</p>
      )}
    </article>
  )
}
