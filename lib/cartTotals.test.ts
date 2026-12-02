import { describe, expect, it } from 'vitest'
import type { CartLineView, CartStoreGroupView } from './types'
import { cartTotals, storeGroupTotals } from './cartTotals'

function line(overrides: Partial<CartLineView> = {}): CartLineView {
  return {
    productId: 'p1',
    variantId: null,
    name: 'Producto',
    imageUrl: null,
    unitPrice: 100,
    currency: 'MXN',
    quantity: 1,
    availableStock: 10,
    blockedReason: null,
    ...overrides,
  }
}

function group(storeId: string, lines: CartLineView[], serviceFee = 2): CartStoreGroupView {
  return { storeId, storeName: storeId, storeLogoUrl: null, lines, serviceFee }
}

describe('storeGroupTotals', () => {
  it('adds the store service fee to the payable subtotal', () => {
    const totals = storeGroupTotals(group('s1', [line({ unitPrice: 200, quantity: 2 })]))
    expect(totals).toEqual({ storeId: 's1', subtotal: 400, serviceFee: 2, total: 402, payableCount: 1 })
  })

  it('charges no fee when the store has no payable lines', () => {
    const totals = storeGroupTotals(group('s1', [line({ blockedReason: 'LIVE_EXCLUSIVE' })]))
    expect(totals).toEqual({ storeId: 's1', subtotal: 0, serviceFee: 0, total: 0, payableCount: 0 })
  })

  it('leaves live-exclusive lines out of the subtotal', () => {
    const totals = storeGroupTotals(
      group('s1', [line({ productId: 'a', unitPrice: 10 }), line({ productId: 'b', unitPrice: 999, blockedReason: 'LIVE_EXCLUSIVE' })]),
    )
    expect(totals.subtotal).toBe(10)
    expect(totals.total).toBe(12)
  })

  it('only counts selected lines and drops the fee when none are selected', () => {
    const g = group('s1', [line({ productId: 'a', unitPrice: 10 }), line({ productId: 'b', unitPrice: 20 })])
    expect(storeGroupTotals(g, (l) => l.productId === 'b').total).toBe(22)
    expect(storeGroupTotals(g, () => false)).toMatchObject({ subtotal: 0, serviceFee: 0, total: 0 })
  })

  it('shows no fee for a store whose fee is zero', () => {
    expect(storeGroupTotals(group('s1', [line()], 0))).toMatchObject({ serviceFee: 0, total: 100 })
  })

  it('rounds to cents', () => {
    expect(storeGroupTotals(group('s1', [line({ unitPrice: 0.1 }), line({ productId: 'b', unitPrice: 0.2 })], 0)).total).toBe(0.3)
  })
})

describe('cartTotals', () => {
  it('returns zeros for an empty cart', () => {
    expect(cartTotals([])).toEqual({ subtotal: 0, serviceFee: 0, total: 0, groups: [] })
  })

  it('sums one fee per store with payable lines into the grand total', () => {
    const totals = cartTotals([
      group('s1', [line({ unitPrice: 200, quantity: 2 })]),
      group('s2', [line({ unitPrice: 50 })]),
      group('s3', [line({ blockedReason: 'LIVE_EXCLUSIVE' })]),
    ])
    expect(totals.subtotal).toBe(450)
    expect(totals.serviceFee).toBe(4)
    expect(totals.total).toBe(454)
    expect(totals.groups.map((g) => g.serviceFee)).toEqual([2, 2, 0])
  })
})
