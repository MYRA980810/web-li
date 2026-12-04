// Header stats for the seller profile. A null input is "unknown" (its backend
// lookup failed): the stat is left out instead of being shown as 0.

export type SellerStatItem = {
  id: 'rating' | 'reviews' | 'followers' | 'lives'
  value: string
  label: string
  accent: boolean
}

export type SellerStatsInput = {
  /** Null when there are no reviews or the source failed. */
  rating: number | null
  reviewCount: number | null
  followersCount: number | null
  livesCount: number | null
}

const formatCount = (n: number) => n.toLocaleString('es-MX')

export function buildSellerStats({ rating, reviewCount, followersCount, livesCount }: SellerStatsInput): SellerStatItem[] {
  const stats: SellerStatItem[] = []
  if (rating !== null && reviewCount !== null && reviewCount > 0) {
    stats.push({ id: 'rating', value: `${rating.toFixed(1)} ★`, label: 'Calificación', accent: false })
  }
  if (reviewCount !== null) stats.push({ id: 'reviews', value: formatCount(reviewCount), label: 'Reseñas', accent: false })
  if (followersCount !== null) {
    stats.push({ id: 'followers', value: formatCount(followersCount), label: 'Seguidores', accent: false })
  }
  if (livesCount !== null) stats.push({ id: 'lives', value: formatCount(livesCount), label: 'Lives realizados', accent: true })
  return stats
}
