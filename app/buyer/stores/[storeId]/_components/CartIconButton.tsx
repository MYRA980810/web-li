'use client'

import Link from 'next/link'
import { useCart } from '@/app/buyer/_providers/CartProvider'

export function CartIconButton() {
  const { count } = useCart()
  return (
    <Link href="/buyer/cart" className="buyer-icon-btn" aria-label={`Carrito, ${count} productos`}>
      🛒
      {count > 0 && <span className="buyer-icon-btn-badge">{count}</span>}
    </Link>
  )
}
