'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { formatMxn } from '@/lib/format'
import type { FeaturedProduct } from '../_lib/storeShowcaseMocks'
import { formatSlideCounter, productHref } from '../_lib/storeShowcase'
import { ProductThumb } from './ProductThumb'
import { SectionHeading } from './SectionHeading'

export type FeaturedCarouselProps = { items: FeaturedProduct[] }

function slideOffsets(scroller: HTMLDivElement): number[] {
  const slides = Array.from(scroller.children) as HTMLElement[]
  const first = slides[0]?.offsetLeft ?? 0
  return slides.map((s) => s.offsetLeft - first)
}

export function FeaturedCarousel({ items }: FeaturedCarouselProps) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  function handleScroll() {
    const scroller = scrollerRef.current
    if (!scroller) return
    const offsets = slideOffsets(scroller)
    let closest = 0
    offsets.forEach((offset, i) => {
      if (Math.abs(offset - scroller.scrollLeft) < Math.abs(offsets[closest]! - scroller.scrollLeft)) closest = i
    })
    setActive(closest)
  }

  function goTo(index: number) {
    const scroller = scrollerRef.current
    if (!scroller) return
    scroller.scrollTo({ left: slideOffsets(scroller)[index] ?? 0, behavior: 'smooth' })
  }

  return (
    <section className="flex flex-col gap-3" aria-roledescription="carrusel" aria-label="Destacados">
      <SectionHeading
        title="Destacados"
        aside={<span className="font-mono text-[13px] text-(--ink-3)">{formatSlideCounter(active, items.length)}</span>}
      />

      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        className="-mx-5 px-5 scroll-px-5 flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide"
      >
        {items.map(({ product, tag }, i) => (
          <Link
            key={product.id}
            href={productHref(product)}
            className="store-featured-card relative w-[86%] lg:w-[70%] aspect-[3/2] shrink-0 snap-start"
            aria-label={`${product.name}, ${i + 1} de ${items.length}`}
          >
            <ProductThumb
              productId={product.id}
              imageUrl={product.imageUrl}
              alt={product.name}
              sizes="(min-width: 1024px) 540px, 86vw"
              priority={i === 0}
            />
            <div className="store-featured-scrim" />
            <span className="store-featured-tag absolute top-4 left-4">{tag}</span>
            <div className="absolute inset-x-0 bottom-0 p-4 flex items-end justify-between gap-3">
              <div className="min-w-0 flex flex-col gap-1">
                <span className="font-display font-bold text-[22px] leading-tight text-(--ink-0) line-clamp-2">
                  {product.name}
                </span>
                <span className="font-display font-bold text-[17px] text-(--ink-0)">
                  {formatMxn(product.price)} {product.currency}
                </span>
              </div>
              <span className="shrink-0 rounded-full bg-white px-4 py-2.5 font-display text-[13px] font-bold text-[#1a0612]">
                Ver producto
              </span>
            </div>
          </Link>
        ))}
      </div>

      {items.length > 1 && (
        <div className="flex justify-center gap-1.5">
          {items.map((item, i) => (
            <button
              key={item.product.id}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Ir al destacado ${i + 1}`}
              aria-current={i === active}
              className={`h-1.5 rounded-full transition-all ${i === active ? 'w-5 bg-brand-500' : 'w-1.5 bg-(--ink-4)'}`}
            />
          ))}
        </div>
      )}
    </section>
  )
}
