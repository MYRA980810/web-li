import Image from 'next/image'
import { fallbackGradient } from '@/lib/visualFallbacks'
import type { BuyerSellerProfileView } from '../_lib/sellerProfileView'
import { SellerHeroTopBar } from './SellerHeroTopBar'
import { VerifiedIcon } from './SellerProfileIcons'

export type SellerHeroProps = {
  seller: Pick<BuyerSellerProfileView, 'id' | 'name' | 'handle' | 'location' | 'photoUrl' | 'verified' | 'sellsOnlyInLives'>
}

export function SellerHero({ seller }: SellerHeroProps) {
  const subtitle = [seller.handle ? `@${seller.handle}` : null, seller.location].filter(Boolean).join(' · ')

  return (
    <section className="relative h-[58svh] min-h-[380px] max-h-[640px] w-full overflow-hidden">
      <div className="seller-profile-hero-photo absolute inset-0">
        {seller.photoUrl ? (
          <Image src={seller.photoUrl} alt={seller.name} fill priority sizes="(min-width: 1024px) 576px, 100vw" className="object-cover object-top" />
        ) : (
          <div className="absolute inset-0" style={{ background: fallbackGradient(seller.id) }} />
        )}
      </div>
      <div className="seller-profile-hero-scrim absolute inset-0" />

      <SellerHeroTopBar sellerName={seller.name} />

      <div className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-2.5 px-5 pb-5">
        {seller.sellsOnlyInLives && <span className="seller-profile-lives-only-chip">Vende solo en lives</span>}
        <h1 className="flex items-center gap-2 font-display font-extrabold text-[32px] leading-[1.05] tracking-[-0.02em] text-(--ink-0)">
          <span>{seller.name}</span>
          {seller.verified && (
            <span className="shrink-0" title="Vendedor verificado">
              <VerifiedIcon size={24} />
              <span className="sr-only">Vendedor verificado</span>
            </span>
          )}
        </h1>
        {subtitle && <p className="text-[14px] text-(--ink-2)">{subtitle}</p>}
      </div>
    </section>
  )
}
