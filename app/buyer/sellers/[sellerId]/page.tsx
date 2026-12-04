import { notFound } from 'next/navigation'
import { fetchSellerProfile, getSellerReviews, lookupStoreBySlug } from '@/lib/buyerStoreActions'
import { getSellerLivesPage } from '@/lib/liveActions'
import { getSessionPayload } from '@/lib/session'
import { SellerProfileError } from './_components/SellerProfileError'
import { SellerProfileScreen } from './_components/SellerProfileScreen'
import { PAST_LIVES_PAGE_SIZE, selectUpcomingLive, toSellerPastLivesView } from './_lib/sellerLivesMappers'
import { toBuyerSellerProfileView } from './_lib/sellerProfileMappers'

const REVIEWS_PAGE_SIZE = 20

// Data loader (not a component): captures the request time once so relative
// review dates render identically on the server and during hydration.
async function loadSellerProfile(sellerId: string) {
  const [profileResult, reviewsResult, session, pastResult, upcomingResult] = await Promise.all([
    fetchSellerProfile(sellerId),
    getSellerReviews(sellerId, 0, REVIEWS_PAGE_SIZE),
    getSessionPayload(),
    getSellerLivesPage(sellerId, 'ENDED', 0, PAST_LIVES_PAGE_SIZE),
    getSellerLivesPage(sellerId, 'SCHEDULED', 0, 1),
  ])
  if (!profileResult.ok) return { ok: false as const, reason: profileResult.reason }

  const { profile } = profileResult
  // The buyer store route is keyed by id and the profile only has the slug:
  // the lookup also reports paused / deactivated / suspended stores.
  const storeLookup = profile.store ? await lookupStoreBySlug(profile.store.slug) : null

  const seller = toBuyerSellerProfileView({
    profile,
    reviews: reviewsResult.ok ? reviewsResult.page.content : null,
    storeLookup,
    viewerId: session?.sub ?? null,
    // A failed lives request hides its section (never shown as "0 lives").
    lives: {
      upcomingLive: selectUpcomingLive(upcomingResult.ok ? upcomingResult.page.content : null),
      pastLives: toSellerPastLivesView(pastResult.ok ? pastResult.page : null),
    },
  })
  return { ok: true as const, seller, loadedAt: Date.now() }
}

export default async function BuyerSellerProfilePage({
  params,
}: {
  params: Promise<{ sellerId: string }>
}) {
  const { sellerId } = await params
  const result = await loadSellerProfile(sellerId)

  if (!result.ok) {
    if (result.reason === 'not-found') notFound()
    return <SellerProfileError />
  }

  return <SellerProfileScreen seller={result.seller} now={result.loadedAt} />
}
