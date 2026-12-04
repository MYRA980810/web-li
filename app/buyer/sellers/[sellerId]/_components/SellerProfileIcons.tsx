import type { ReactNode } from 'react'
import { formatStarLabel, starFills } from '../_lib/sellerProfileFormat'

export type SellerProfileIconProps = { size?: number }

function LineIcon({ size = 20, children }: { size?: number; children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export function BackIcon({ size }: SellerProfileIconProps) {
  return (
    <LineIcon size={size}>
      <path d="M15 5l-7 7 7 7" />
    </LineIcon>
  )
}

export function ShareIcon({ size }: SellerProfileIconProps) {
  return (
    <LineIcon size={size}>
      <path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" />
      <path d="M8 11H6a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-2" />
    </LineIcon>
  )
}

export function MoreIcon({ size }: SellerProfileIconProps) {
  return (
    <LineIcon size={size}>
      <circle cx="5" cy="12" r="1.3" fill="currentColor" />
      <circle cx="12" cy="12" r="1.3" fill="currentColor" />
      <circle cx="19" cy="12" r="1.3" fill="currentColor" />
    </LineIcon>
  )
}

export function CloseIcon({ size }: SellerProfileIconProps) {
  return (
    <LineIcon size={size}>
      <path d="M6 6l12 12M18 6L6 18" />
    </LineIcon>
  )
}

export function BellIcon({ size }: SellerProfileIconProps) {
  return (
    <LineIcon size={size}>
      <path d="M6 9a6 6 0 1 1 12 0c0 5 2 6.5 2 6.5H4S6 14 6 9" />
      <path d="M10 19a2 2 0 0 0 4 0" />
    </LineIcon>
  )
}

export function ChevronRightIcon({ size = 14 }: SellerProfileIconProps) {
  return (
    <LineIcon size={size}>
      <path d="M9 5l7 7-7 7" />
    </LineIcon>
  )
}

/** Filled badge with a check — "verified seller". */
export function VerifiedIcon({ size = 22 }: SellerProfileIconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <path
        fill="var(--brand-400)"
        d="M12 1.8l2.4 1.9 3-.3 1 2.9 2.7 1.4-.6 3 1.5 2.6-2.2 2.1-.1 3-3 .6-1.6 2.6-2.8-1.1-2.8 1.1-1.6-2.6-3-.6-.1-3L1.9 13.3l1.5-2.6-.6-3 2.7-1.4 1-2.9 3 .3z"
      />
      <path d="M8 12.2l2.7 2.7L16.2 9.4" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export type StarRowProps = { rating: number; size?: number }

/** Five stars; `rating` is rounded to the nearest whole star. */
const STAR_PATH = 'M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z'

function Star({ size, className }: { size: number; className: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className={className}>
      <path fill="currentColor" d={STAR_PATH} />
    </svg>
  )
}

/** Five stars with half-star support (0.5 steps, see starFills). */
export function StarRow({ rating, size = 13 }: StarRowProps) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={formatStarLabel(rating)}>
      {starFills(rating).map((fill, i) =>
        fill === 'half' ? (
          <span key={i} className="relative inline-flex">
            <Star size={size} className="text-(--ink-4)" />
            <span className="absolute inset-y-0 left-0 w-1/2 overflow-hidden">
              <Star size={size} className="text-brand-400" />
            </span>
          </span>
        ) : (
          <Star key={i} size={size} className={fill === 'full' ? 'text-brand-400' : 'text-(--ink-4)'} />
        ),
      )}
    </span>
  )
}
