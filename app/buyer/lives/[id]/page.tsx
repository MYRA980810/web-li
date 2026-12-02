import { LiveFeedScreen } from './_components/LiveFeedScreen'
import { getActiveLiveOrder, getLiveById, getLiveProducts } from '@/lib/liveActions'
import { getSellerProfile, getStoreBySlug } from '@/lib/buyerStoreActions'
import { getSellerFollowerCount, getSellerFollowingStatus } from '@/lib/sellerFollowActions'
import { getSessionPayload } from '@/lib/session'
import { resolveLiveHeader } from './_lib/liveHeader'

export default async function BuyerLiveDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const [live, productsResult, initialOrder] = await Promise.all([
    getLiveById(id),
    getLiveProducts(id),
    getActiveLiveOrder(id),
  ])

  // getLiveById collapses "not found" and transient backend/auth failures into
  // the same null — logged here so an outage is at least visible server-side.
  // The screen itself shows a graceful fallback instead of silently redirecting
  // the buyer away, since we can't tell "gone" from "temporarily unreachable".
  if (!live) console.error('BuyerLiveDetailPage: getLiveById returned null for live', id)

  const products = productsResult.ok ? productsResult.products : []

  // Header: lives carry only sellerId. The public seller profile gives name and
  // avatar; Follow targets the seller account. The store card is only fetched
  // as an avatar fallback. Any failure degrades to no Follow — never to a
  // broken player.
  const [profile, followerCountResult, initialFollowing, session] = live
    ? await Promise.all([
        getSellerProfile(live.sellerId),
        getSellerFollowerCount(live.sellerId),
        getSellerFollowingStatus(live.sellerId),
        getSessionPayload(),
      ])
    : [null, null, false, null]
  const storeCard = profile?.store && !profile.avatarUrl ? await getStoreBySlug(profile.store.slug) : null
  const { seller, follow } = resolveLiveHeader({
    profile,
    storeLogoUrl: storeCard?.logoUrl ?? null,
    followerCount: followerCountResult?.ok ? followerCountResult.count : null,
    viewerId: session?.sub ?? null,
  })

  return (
    <LiveFeedScreen
      live={live}
      products={products}
      seller={seller}
      follow={follow}
      initialFollowing={initialFollowing}
      initialOrder={initialOrder}
    />
  )
}
