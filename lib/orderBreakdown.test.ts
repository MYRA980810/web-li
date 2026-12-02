import { describe, expect, it } from 'vitest'
import { orderBreakdownRows } from './orderBreakdown'

describe('orderBreakdownRows', () => {
  it('lists products, shipping, service and total from the server amounts', () => {
    expect(
      orderBreakdownRows({ productsSubtotal: 400, shippingTotal: 99, serviceFee: 2, total: 501 }),
    ).toEqual([
      { key: 'products', label: 'Productos', amount: 400 },
      { key: 'shipping', label: 'Envío', amount: 99 },
      { key: 'service', label: 'Servicio', amount: 2 },
      { key: 'total', label: 'Total', amount: 501 },
    ])
  })

  it('returns no rows for a failed checkout result (null amounts)', () => {
    expect(
      orderBreakdownRows({ productsSubtotal: null, shippingTotal: null, serviceFee: null, total: null }),
    ).toEqual([])
  })

  it('omits the service row when the effective fee is zero', () => {
    const rows = orderBreakdownRows({ productsSubtotal: 130, shippingTotal: 0, serviceFee: 0, total: 130 })
    expect(rows.map((r) => r.key)).toEqual(['products', 'total'])
  })

  it('omits the shipping row when there is no shipping charge', () => {
    const rows = orderBreakdownRows({ productsSubtotal: 400, shippingTotal: 0, serviceFee: 2, total: 402 })
    expect(rows.map((r) => r.key)).toEqual(['products', 'service', 'total'])
  })

  it('never derives products as total minus fee when productsSubtotal is missing', () => {
    expect(orderBreakdownRows({ serviceFee: 2, total: 402 })).toEqual([
      { key: 'service', label: 'Servicio', amount: 2 },
      { key: 'total', label: 'Total', amount: 402 },
    ])
  })
})
