import Link from 'next/link'
import type { CategoryCount } from '../_lib/storeShowcase'
import { catalogHref } from '../_lib/storeShowcase'

export type StoreCatalogCardProps = { storeId: string; productCount: number; categories: CategoryCount[] }

export function StoreCatalogCard({ storeId, productCount, categories }: StoreCatalogCardProps) {
  return (
    <section className="store-catalog-card flex flex-col gap-4 p-5" aria-labelledby="store-catalog-title">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5 min-w-0">
          <h2 id="store-catalog-title" className="font-display font-bold text-[19px] text-(--ink-0)">
            Catálogo de la tienda
          </h2>
          <span className="text-[12px] text-(--ink-2)">
            {productCount} {productCount === 1 ? 'producto' : 'productos'} · {categories.length}{' '}
            {categories.length === 1 ? 'categoría' : 'categorías'}
          </span>
        </div>
        <Link
          href={catalogHref(storeId)}
          className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-white text-[18px] font-bold text-[#1a0612]"
          aria-label="Ver catálogo completo"
        >
          →
        </Link>
      </div>
      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <Link key={c.name} href={catalogHref(storeId, { category: c.name })} className="category-pill !px-3 !py-1.5 !text-[12px]">
              {c.name} · {c.count}
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}
