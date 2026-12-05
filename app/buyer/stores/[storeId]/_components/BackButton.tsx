'use client'

import { useRouter } from 'next/navigation'

export type BackButtonProps = {
  /** Where to go when there is no previous entry in this tab's history (e.g. opened from a shared link). */
  fallbackHref: string
  ariaLabel?: string
}

/**
 * Pops the history stack instead of pushing a new entry, so going back from a
 * sub-page (catalog, offers) never ping-pongs with the store page.
 */
export function BackButton({ fallbackHref, ariaLabel = 'Volver' }: BackButtonProps) {
  const router = useRouter()

  const handleClick = () => {
    if (window.history.length > 1) router.back()
    else router.replace(fallbackHref)
  }

  return (
    <button type="button" onClick={handleClick} className="buyer-icon-btn" aria-label={ariaLabel}>
      ←
    </button>
  )
}
