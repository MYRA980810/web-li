import { describe, expect, it } from 'vitest'
import { buildOrderListQuery, orderListErrorMessage } from './orderList'

describe('buildOrderListQuery', () => {
  it('sends default paging when no filter is given', () => {
    expect(buildOrderListQuery({})).toBe('page=0&size=20')
  })

  it('joins statuses with commas and keeps channel', () => {
    const params = new URLSearchParams(buildOrderListQuery({ channel: 'STORE', status: ['PAID', 'SHIPPED'] }))
    expect(params.get('channel')).toBe('STORE')
    expect(params.get('status')).toBe('PAID,SHIPPED')
  })

  it('omits an empty status list', () => {
    expect(buildOrderListQuery({ status: [] })).not.toContain('status')
  })

  it('URL-encodes the + of an offset as %2B', () => {
    const query = buildOrderListQuery({ from: '2026-11-01T00:00:00+06:00', to: '2026-11-30' })
    expect(query).toContain('from=2026-11-01T00%3A00%3A00%2B06%3A00')
    expect(query).toContain('to=2026-11-30')
    expect(new URLSearchParams(query).get('from')).toBe('2026-11-01T00:00:00+06:00')
  })

  it('clamps size to 1..100 and page to >= 0', () => {
    expect(new URLSearchParams(buildOrderListQuery({ size: 500 })).get('size')).toBe('100')
    expect(new URLSearchParams(buildOrderListQuery({ size: 0 })).get('size')).toBe('1')
    expect(new URLSearchParams(buildOrderListQuery({ page: -3 })).get('page')).toBe('0')
    expect(new URLSearchParams(buildOrderListQuery({ page: 2.7, size: 30 })).toString()).toBe('page=2&size=30')
  })
})

describe('orderListErrorMessage', () => {
  it('maps INVALID_ORDER_FILTER from the code or the type slug', () => {
    expect(orderListErrorMessage('INVALID_ORDER_FILTER', 'raw')).toBe('Los filtros de pedidos no son válidos')
    expect(orderListErrorMessage('invalid-order-filter', 'raw')).toBe('Los filtros de pedidos no son válidos')
  })

  it('keeps the server message for other codes', () => {
    expect(orderListErrorMessage('FORBIDDEN', 'Sin permiso')).toBe('Sin permiso')
    expect(orderListErrorMessage(null, 'Error')).toBe('Error')
  })
})
