'use client'

import { useMockFavorites } from '../_hooks/useMockFavorites'

export type FavoriteButtonProps = { productId: string }

export function FavoriteButton({ productId }: FavoriteButtonProps) {
  const { isFavorite, toggle } = useMockFavorites()
  const active = isFavorite(productId)

  return (
    <button
      type="button"
      className={`buyer-fav-btn${active ? ' active' : ''}`}
      aria-label={active ? 'Quitar de favoritos' : 'Agregar a favoritos'}
      aria-pressed={active}
      onClick={() => toggle(productId)}
    >
      {active ? '♥' : '♡'}
    </button>
  )
}
