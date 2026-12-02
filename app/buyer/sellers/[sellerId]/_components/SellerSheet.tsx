'use client'

import { useEffect, useId, useSyncExternalStore, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { CloseIcon } from './SellerProfileIcons'

export type SellerSheetProps = {
  title: string
  subtitle: string
  onClose: () => void
  children: ReactNode
}

const noopSubscribe = () => () => {}

// Shared bottom-sheet shell for the seller profile. Render it only while open.
// Portal: .screen-enter creates a stacking context that would trap position:fixed.
export function SellerSheet({ title, subtitle, onClose, children }: SellerSheetProps) {
  const isClient = useSyncExternalStore(noopSubscribe, () => true, () => false)
  const titleId = useId()

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [])

  if (!isClient) return null

  return createPortal(
    <>
      <div className="stock-filter-overlay" onClick={onClose} aria-hidden="true" />
      <div className="stock-filter-drawer lg:max-w-xl lg:mx-auto" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className="stock-filter-handle" aria-hidden="true" />

        <div className="flex items-center gap-3 px-5 pt-4 pb-3">
          <button type="button" onClick={onClose} className="buyer-lives-header-btn" aria-label="Cerrar">
            <CloseIcon size={18} />
          </button>
          <div className="flex min-w-0 flex-col">
            <h2 id={titleId} className="font-display font-extrabold text-[19px] leading-tight text-(--ink-0) truncate">
              {title}
            </h2>
            <span className="text-[13px] text-(--ink-3) truncate">{subtitle}</span>
          </div>
        </div>

        <div className="flex flex-col gap-5 overflow-y-auto overscroll-contain px-5 pt-2 pb-[max(env(safe-area-inset-bottom),24px)]">
          {children}
        </div>
      </div>
    </>,
    document.body,
  )
}
