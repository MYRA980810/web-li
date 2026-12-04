import { Ambient } from '@/components/Ambient'
import type { BuyerSellerProfileView } from '../_lib/sellerProfileView'
import { PastLivesSection } from './PastLivesSection'
import { ReviewsSection } from './ReviewsSection'
import { SellerHero } from './SellerHero'
import { SellerProfileActions } from './SellerProfileActions'
import { SellerStoreLink } from './SellerStoreLink'
import { UpcomingLiveCard } from './UpcomingLiveCard'

export type SellerProfileScreenProps = {
  seller: BuyerSellerProfileView
  /** Request-time "now" (epoch ms) shared by server and client renders. */
  now: number
}

export function SellerProfileScreen({ seller, now }: SellerProfileScreenProps) {
  return (
    <>
      <Ambient />
      <main className="stage screen-enter mx-auto max-w-xl pb-28">
        <SellerHero seller={seller} />

        <div className="flex flex-col gap-7 px-5 pt-4">
          <div className="reveal d1 flex flex-col gap-4">
            <SellerProfileActions
              sellerId={seller.id}
              stats={{
                rating: seller.rating,
                reviewCount: seller.reviewCount,
                livesCount: seller.livesCount,
                followersCount: seller.followersCount,
              }}
              follow={seller.follow}
            />
            {seller.upcomingLive && <UpcomingLiveCard live={seller.upcomingLive} />}
            {seller.store && <SellerStoreLink store={seller.store} />}
          </div>

          <div className="reveal d2">
            <PastLivesSection key={seller.id} sellerId={seller.id} sellerName={seller.name} pastLives={seller.pastLives} />
          </div>

          <div className="reveal d3">
            <ReviewsSection
              sellerName={seller.name}
              rating={seller.rating}
              reviewCount={seller.reviewCount}
              ratingBreakdown={seller.ratingBreakdown}
              reviews={seller.reviews}
              now={now}
            />
          </div>
        </div>
      </main>
    </>
  )
}
