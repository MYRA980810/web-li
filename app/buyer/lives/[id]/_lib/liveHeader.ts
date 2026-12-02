import type { SellerProfileResponse, StoreCardResponse } from '@/lib/buyerStoreActions'

export type LiveSellerInfo = {
  name: string
  avatarUrl: string | null
}

/** Store behind the Follow button; Follow only exists at store level. */
export type LiveStoreInfo = {
  id: string
  name: string
  logoUrl: string | null
  followerCount: number
}

export type LiveHeaderInfo = {
  seller: LiveSellerInfo
  /** Null hides Follow: store-less seller, or profile/store lookup failure. */
  store: LiveStoreInfo | null
}

const GENERIC_SELLER_NAME = 'Vendedor'

/** Builds the live header from the seller profile and, when the profile
 * reports a store, the store card resolved from its slug. */
export function resolveLiveHeader(
  profile: SellerProfileResponse | null,
  storeCard: StoreCardResponse | null,
): LiveHeaderInfo {
  const store: LiveStoreInfo | null =
    profile?.store && storeCard
      ? { id: storeCard.id, name: storeCard.name, logoUrl: storeCard.logoUrl, followerCount: storeCard.followerCount }
      : null

  return {
    seller: {
      name: profile?.displayName?.trim() || GENERIC_SELLER_NAME,
      avatarUrl: profile?.avatarUrl ?? store?.logoUrl ?? null,
    },
    store,
  }
}
