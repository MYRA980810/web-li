import Image from 'next/image'
import { fallbackGradient } from '@/lib/visualFallbacks'

export type ProductThumbProps = {
  productId: string
  imageUrl: string | null
  alt: string
  sizes: string
  className?: string
  priority?: boolean
}

/** Product image filling its (relative) parent, with the shared gradient fallback. */
export function ProductThumb({ productId, imageUrl, alt, sizes, className = '', priority }: ProductThumbProps) {
  return (
    <div
      className={`absolute inset-0 ${className}`}
      style={imageUrl ? undefined : { background: fallbackGradient(productId) }}
    >
      {imageUrl && <Image src={imageUrl} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />}
    </div>
  )
}
