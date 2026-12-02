import Image from 'next/image'

export type OrderThumbProps = {
  src: string | null
  alt: string
}

/** Product image of an order, or a placeholder (STORE orders have no image). */
export function OrderThumb({ src, alt }: OrderThumbProps) {
  return (
    <div className="stock-product-thumb relative" style={{ background: 'var(--bg-2)' }}>
      {src ? (
        <Image src={src} alt={alt} fill sizes="64px" className="object-cover" />
      ) : (
        <span className="text-[22px]" aria-hidden="true">
          📦
        </span>
      )}
    </div>
  )
}
