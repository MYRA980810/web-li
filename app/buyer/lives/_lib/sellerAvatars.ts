type AvatarCard = { sellerId: string; sellerAvatarUrl?: string | null }

/**
 * Realtime feed updates do not carry `sellerAvatarUrl` (handoff PR E #53), and
 * the listing returns null when the avatar lookup failed. A card that arrives
 * without an avatar keeps the one already known for its seller, so a refresh
 * never wipes a known avatar. A non-null fresh avatar always wins.
 */
export function preserveSellerAvatars<T extends AvatarCard>(previous: readonly T[], fresh: T[]): T[] {
  const known = new Map<string, string>()
  for (const card of previous) {
    if (card.sellerAvatarUrl) known.set(card.sellerId, card.sellerAvatarUrl)
  }
  if (known.size === 0) return fresh

  return fresh.map((card) => {
    if (card.sellerAvatarUrl) return card
    const avatar = known.get(card.sellerId)
    return avatar ? { ...card, sellerAvatarUrl: avatar } : card
  })
}
