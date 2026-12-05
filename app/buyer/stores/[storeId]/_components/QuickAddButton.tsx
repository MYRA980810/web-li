'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCart } from '@/app/buyer/_providers/CartProvider'
import type { BuyerProductCardView } from '@/lib/types'
import { productHref, resolveQuickAdd } from '../_lib/storeShowcase'

const REJECTION_LABELS: Record<string, string> = {
  UNAVAILABLE: 'Ya no está disponible',
  LIVE_EXCLUSIVE: 'Solo disponible durante el live',
  QUANTITY_LIMIT_EXCEEDED: 'Alcanzaste el máximo por producto',
}

type Status = { kind: 'idle' } | { kind: 'adding' } | { kind: 'added' } | { kind: 'error'; message: string }

export type QuickAddButtonProps = {
  product: BuyerProductCardView
  /** `solid` = pink filled (offers, catalog); `ghost` = outlined (best sellers). */
  tone?: 'solid' | 'ghost'
}

export function QuickAddButton({ product, tone = 'solid' }: QuickAddButtonProps) {
  const router = useRouter()
  const { addItem } = useCart()
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const decision = resolveQuickAdd(product)

  function resetLater() {
    window.setTimeout(() => setStatus({ kind: 'idle' }), 1800)
  }

  async function handleClick() {
    if (decision.kind === 'navigate') {
      router.push(productHref(product))
      return
    }
    if (decision.kind !== 'add' || status.kind === 'adding') return

    setStatus({ kind: 'adding' })
    const result = await addItem(product.storeId, product.id, decision.variantId, 1)
    if (!result.ok) {
      setStatus({ kind: 'error', message: result.error })
    } else if (!result.result.success) {
      const reason = result.result.rejectionReason
      setStatus({ kind: 'error', message: (reason && REJECTION_LABELS[reason]) || 'No se pudo agregar al carrito' })
    } else {
      setStatus({ kind: 'added' })
    }
    resetLater()
  }

  const unavailable = decision.kind === 'unavailable'
  const label = unavailable
    ? `${product.name} agotado`
    : decision.kind === 'navigate'
      ? `Elegir opciones de ${product.name}`
      : `Agregar ${product.name} al carrito`

  return (
    <span className="relative shrink-0">
      <button
        type="button"
        className={`store-quick-add-btn${tone === 'ghost' ? ' ghost' : ''}${status.kind === 'added' ? ' done' : ''}`}
        aria-label={label}
        disabled={unavailable || status.kind === 'adding'}
        onClick={handleClick}
      >
        {status.kind === 'added' ? '✓' : status.kind === 'adding' ? '…' : '+'}
      </button>
      <span role="status" aria-live="polite" className={status.kind === 'error' ? 'store-quick-add-error' : 'sr-only'}>
        {status.kind === 'error' ? status.message : status.kind === 'added' ? 'Agregado al carrito' : ''}
      </span>
    </span>
  )
}
