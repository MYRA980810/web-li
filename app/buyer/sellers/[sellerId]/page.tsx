import { SellerProfileScreen } from './_components/SellerProfileScreen'
import { getMockSellerProfile } from './_lib/sellerProfileMocks'

// Data loader (not a component): captures the request time once so relative
// review dates render identically on the server and during hydration.
async function loadSellerProfile(sellerId: string) {
  // MOCK: replace with the buyer seller-profile endpoint + mapper once it exists.
  return { seller: getMockSellerProfile(sellerId), loadedAt: Date.now() }
}

export default async function BuyerSellerProfilePage({
  params,
}: {
  params: Promise<{ sellerId: string }>
}) {
  const { sellerId } = await params
  const { seller, loadedAt } = await loadSellerProfile(sellerId)

  return <SellerProfileScreen seller={seller} now={loadedAt} />
}
