import type { SellerProfileResponse } from '@/lib/buyerStoreActions'

export type LiveSellerInfo = {
  name: string
  avatarUrl: string | null
}

/** Seller account behind the Follow button. */
export type LiveFollowInfo = {
  sellerId: string
  followerCount: number
}

export type LiveHeaderInfo = {
  seller: LiveSellerInfo
  /** Null hides Follow: profile/count lookup failure, or the viewer is the seller. */
  follow: LiveFollowInfo | null
}

export type LiveHeaderSources = {
  profile: SellerProfileResponse | null
  /** Logo of the seller's store, used only as an avatar fallback. */
  storeLogoUrl: string | null
  /** Null when the follower count could not be loaded. */
  followerCount: number | null
  /** JWT `sub` of the viewer; null when anonymous. */
  viewerId: string | null
}

const GENERIC_SELLER_NAME = 'Vendedor'

/** Builds the live header from the public seller profile and follower count. */
export function resolveLiveHeader({ profile, storeLogoUrl, followerCount, viewerId }: LiveHeaderSources): LiveHeaderInfo {
  const follow: LiveFollowInfo | null =
    profile && followerCount !== null && viewerId !== profile.sellerId
      ? { sellerId: profile.sellerId, followerCount }
      : null

  return {
    seller: {
      name: profile?.displayName?.trim() || GENERIC_SELLER_NAME,
      avatarUrl: profile?.avatarUrl ?? storeLogoUrl ?? null,
    },
    follow,
  }
}
