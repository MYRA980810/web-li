'use client'

import { useRouter } from 'next/navigation'
import { BackIcon, MoreIcon, ShareIcon } from './SellerProfileIcons'

export type SellerHeroTopBarProps = {
  sellerName: string
}

export function SellerHeroTopBar({ sellerName }: SellerHeroTopBarProps) {
  const router = useRouter()

  const handleShare = async () => {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: sellerName, url })
      } else {
        await navigator.clipboard.writeText(url)
      }
    } catch {
      // User cancelled the share sheet or clipboard is unavailable — nothing to do.
    }
  }

  return (
    <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-4 pt-[max(env(safe-area-inset-top),16px)]">
      <button type="button" onClick={() => router.back()} className="buyer-lives-header-btn" aria-label="Volver">
        <BackIcon />
      </button>
      <div className="flex items-center gap-2">
        <button type="button" onClick={handleShare} className="buyer-lives-header-btn" aria-label="Compartir perfil">
          <ShareIcon />
        </button>
        {/* TODO: options menu (reportar, bloquear) once the product defines it. */}
        <button type="button" className="buyer-lives-header-btn" aria-label="Más opciones">
          <MoreIcon />
        </button>
      </div>
    </div>
  )
}
