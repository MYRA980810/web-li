import { LiveFeedScreen, type LiveStoreInfo } from './_components/LiveFeedScreen'
import { getActiveLiveOrder, getLiveById, getLiveProducts } from '@/lib/liveActions'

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

  // Lives no longer carry a storeId (seller-first contract); the header is
  // resolved from the seller profile in a follow-up change.
  const store: LiveStoreInfo | null = null
  const initialFollowing = false

  return (
    <LiveFeedScreen
      live={live}
      products={products}
      store={store}
      initialFollowing={initialFollowing}
      initialOrder={initialOrder}
    />
  )
}
