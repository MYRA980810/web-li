import type { CartLineView, CartStoreGroupView } from './types'

// Client-side cart estimate. The amount actually charged is the checkout's
// `results[].total`; this only previews it, including the per-store service
// fee each STORE order will carry.

export type StoreGroupTotals = {
  storeId: string
  /** Payable (non-blocked, selected) lines only. */
  subtotal: number
  /** The store's fee, or 0 when none of its lines will be checked out. */
  serviceFee: number
  total: number
  payableCount: number
}

export type CartTotals = {
  subtotal: number
  serviceFee: number
  total: number
  groups: StoreGroupTotals[]
}

const toCents = (amount: number): number => Math.round(amount * 100) / 100

function isPayable(line: CartLineView): boolean {
  return line.blockedReason === null
}

export function storeGroupTotals(
  group: CartStoreGroupView,
  isSelected: (line: CartLineView) => boolean = () => true,
): StoreGroupTotals {
  const payable = group.lines.filter((l) => isPayable(l) && isSelected(l))
  const subtotal = toCents(payable.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0))
  // The fee is charged once per store order, and never on its own.
  const serviceFee = payable.length > 0 ? Math.max(0, group.serviceFee) : 0
  return { storeId: group.storeId, subtotal, serviceFee, total: toCents(subtotal + serviceFee), payableCount: payable.length }
}

export function cartTotals(
  groups: CartStoreGroupView[],
  isSelected?: (line: CartLineView) => boolean,
): CartTotals {
  const perGroup = groups.map((g) => storeGroupTotals(g, isSelected))
  const subtotal = toCents(perGroup.reduce((sum, g) => sum + g.subtotal, 0))
  const serviceFee = toCents(perGroup.reduce((sum, g) => sum + g.serviceFee, 0))
  return { subtotal, serviceFee, total: toCents(subtotal + serviceFee), groups: perGroup }
}
