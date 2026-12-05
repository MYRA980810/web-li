import Image from 'next/image'
import Link from 'next/link'
import { fallbackGradient, storeInitials } from '@/lib/visualFallbacks'
import type { BuyerStoreView } from '@/lib/types'
import { BackButton } from './BackButton'
import { CartIconButton } from './CartIconButton'

export type StoreShowcaseHeaderProps = { store: BuyerStoreView; productCount: number }

export function StoreShowcaseHeader({ store, productCount }: StoreShowcaseHeaderProps) {
  const rating = store.reviewCount > 0 ? `★ ${store.rating.toFixed(1)}` : 'Sin reseñas'
  return (
    <header className="buyer-store-top-bar gap-3">
      <BackButton fallbackHref="/buyer/buscar" />
      <div className="flex-1 min-w-0 flex items-center gap-3">
        <div
          className="buyer-store-avatar"
          style={{ width: 44, height: 44, fontSize: 15, ...(store.logoUrl ? {} : { background: fallbackGradient(store.id) }) }}
        >
          {store.logoUrl ? (
            <Image src={store.logoUrl} alt={store.name} fill sizes="44px" className="object-cover" />
          ) : (
            storeInitials(store.name)
          )}
        </div>
        <div className="min-w-0 flex flex-col">
          <h1 className="font-display font-bold text-[17px] leading-tight text-(--ink-0) truncate">{store.name}</h1>
          <span className="text-[12px] text-(--ink-2) truncate">
            <span className="text-[#fbbf6b]">{rating}</span> · {productCount} {productCount === 1 ? 'producto' : 'productos'}
            {store.ownerId && (
              <>
                {' · '}
                <Link
                  href={`/buyer/sellers/${encodeURIComponent(store.ownerId)}`}
                  className="font-semibold text-brand-300 hover:text-brand-400"
                >
                  Ver vendedor
                </Link>
              </>
            )}
          </span>
        </div>
      </div>
      <CartIconButton />
    </header>
  )
}
