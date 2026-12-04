import { describe, expect, it } from 'vitest'
import { buildSellerStats } from './sellerStats'

describe('buildSellerStats', () => {
  it('lists rating, reviews, followers and lives when all are known', () => {
    expect(buildSellerStats({ rating: 4.62, reviewCount: 1234, followersCount: 980, livesCount: 12 })).toEqual([
      { id: 'rating', value: '4.6 ★', label: 'Calificación', accent: false },
      { id: 'reviews', value: '1,234', label: 'Reseñas', accent: false },
      { id: 'followers', value: '980', label: 'Seguidores', accent: false },
      { id: 'lives', value: '12', label: 'Lives realizados', accent: true },
    ])
  })

  it('never shows a 0.0 rating: no reviews keeps only the review count', () => {
    const stats = buildSellerStats({ rating: null, reviewCount: 0, followersCount: 0, livesCount: 0 })
    expect(stats.map((s) => [s.id, s.value])).toEqual([
      ['reviews', '0'],
      ['followers', '0'],
      ['lives', '0'],
    ])
  })

  it('hides every stat whose source is unknown (null), never rendering it as 0', () => {
    expect(buildSellerStats({ rating: null, reviewCount: null, followersCount: null, livesCount: null })).toEqual([])
    expect(
      buildSellerStats({ rating: 4.2, reviewCount: null, followersCount: null, livesCount: 3 }).map((s) => s.id),
    ).toEqual(['lives'])
  })
})
