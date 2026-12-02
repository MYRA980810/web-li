import { describe, expect, it } from 'vitest'
import type { OrderListItem } from './orderList'
import type { OrderListResult } from './orderActions'
import {
  ORDER_LIST_NETWORK_ERROR,
  ORDER_LIST_MALFORMED_ERROR,
  appendOrderPage,
  buildOrderTimeline,
  periodStart,
  settleSellerOrderPage,
  toSellerOrderView,
} from './sellerOrderView'

const NOW = new Date(2026, 10, 29, 18, 0)

function order(overrides: Partial<OrderListItem> = {}): OrderListItem {
  return {
    id: 'abcdef12-0000-4000-8000-000000000001',
    buyerId: 'b1',
    storeId: 's1',
    sellerId: 'u1',
    salesChannel: 'STORE',
    liveSessionId: null,
    status: 'PAID',
    currency: 'MXN',
    serviceFee: 2,
    productsSubtotal: 300,
    shippingTotal: 50,
    total: 352,
    shippingAddress: 'Av. Juárez 100',
    trackingNumber: null,
    createdAt: new Date(2026, 10, 29, 14, 35).toISOString(),
    updatedAt: new Date(2026, 10, 29, 14, 35).toISOString(),
    items: [
      { id: 'i1', productId: 'p1', productName: 'Bolso', unitPrice: 100, currency: 'MXN', quantity: 1, subtotal: 100, status: 'PAID', imageUrl: null },
      { id: 'i2', productId: 'p2', productName: 'Reloj', unitPrice: 200, currency: 'MXN', quantity: 1, subtotal: 200, status: 'PAID', imageUrl: 'https://res.cloudinary.com/x.jpg' },
    ],
    ...overrides,
  }
}

describe('toSellerOrderView', () => {
  it('maps server fields and excludes the buyer service fee from the amount', () => {
    const view = toSellerOrderView(order(), NOW)
    expect(view).toMatchObject({
      id: 'abcdef12-0000-4000-8000-000000000001',
      orderCode: '#ABCDEF12',
      productLabel: 'Bolso +1',
      imageUrl: null,
      amount: 350,
      status: 'PAID',
      channel: 'STORE',
      dateLabel: 'HOY',
      timeLabel: '14:35',
      fullDateLabel: 'Hoy, 14:35',
      shippingAddress: 'Av. Juárez 100',
      trackingNumber: null,
    })
  })

  it('ignores expired items for the label and image', () => {
    const base = order()
    const view = toSellerOrderView(order({ items: [{ ...base.items[0], status: 'EXPIRED' }, base.items[1]] }), NOW)
    expect(view.productLabel).toBe('Reloj')
    expect(view.imageUrl).toBe('https://res.cloudinary.com/x.jpg')
  })

  it('labels yesterday and older dates', () => {
    expect(toSellerOrderView(order({ createdAt: new Date(2026, 10, 28, 9, 5).toISOString() }), NOW).dateLabel).toBe('AYER')
    const old = toSellerOrderView(order({ createdAt: new Date(2026, 7, 12, 9, 40).toISOString() }), NOW)
    expect(old.dateLabel).toBe('12 AGO')
    expect(old.fullDateLabel).toBe('12 Agosto, 09:40')
  })
})

describe('buildOrderTimeline', () => {
  it('marks shipping as current while PAID', () => {
    const steps = buildOrderTimeline(toSellerOrderView(order(), NOW))
    expect(steps.map((s) => s.state)).toEqual(['done', 'current', 'pending'])
  })

  it('shows the tracking number once shipped and completes on DELIVERED', () => {
    const shipped = buildOrderTimeline(toSellerOrderView(order({ status: 'SHIPPED', trackingNumber: 'TRK1' }), NOW))
    expect(shipped[1]).toMatchObject({ state: 'done', detail: 'Guía TRK1' })
    expect(shipped[2].state).toBe('current')
    const delivered = buildOrderTimeline(toSellerOrderView(order({ status: 'DELIVERED' }), NOW))
    expect(delivered.map((s) => s.state)).toEqual(['done', 'done', 'done'])
  })
})

describe('periodStart', () => {
  it('returns no lower bound for recientes', () => {
    expect(periodStart('recientes', NOW)).toBeUndefined()
  })

  it('returns local midnight of today, 7 days or 30 days as an ISO instant', () => {
    expect(periodStart('hoy', NOW)).toBe(new Date(2026, 10, 29).toISOString())
    expect(periodStart('semana', NOW)).toBe(new Date(2026, 10, 23).toISOString())
    expect(periodStart('mes', NOW)).toBe(new Date(2026, 9, 31).toISOString())
  })
})

describe('appendOrderPage', () => {
  it('appends and drops orders already listed (pages shift as new orders arrive)', () => {
    const a = toSellerOrderView(order({ id: 'a' }), NOW)
    const b = toSellerOrderView(order({ id: 'b' }), NOW)
    expect(appendOrderPage([a], [a, b]).map((o) => o.id)).toEqual(['a', 'b'])
  })
})

describe('settleSellerOrderPage', () => {
  const page = (content: OrderListItem[], number = 0, last = true) => ({
    content,
    totalElements: content.length,
    totalPages: 1,
    number,
    size: 20,
    first: number === 0,
    last,
    empty: content.length === 0,
  })

  it('maps a successful page into views with paging info', async () => {
    const res: OrderListResult = { ok: true, page: page([order()], 2, false) }
    const outcome = await settleSellerOrderPage(Promise.resolve(res), NOW)
    expect(outcome).toMatchObject({ ok: true, nextPage: 3, hasMore: true })
    expect(outcome.ok && outcome.orders.map((o) => o.orderCode)).toEqual(['#ABCDEF12'])
  })

  it('passes a backend error through', async () => {
    const res: OrderListResult = { ok: false, error: 'Sin permiso', code: 'FORBIDDEN' }
    expect(await settleSellerOrderPage(Promise.resolve(res), NOW)).toEqual({ ok: false, error: 'Sin permiso' })
  })

  it('turns a rejected request into a network error instead of rejecting', async () => {
    const outcome = await settleSellerOrderPage(Promise.reject(new Error('boom')), NOW)
    expect(outcome).toEqual({ ok: false, error: ORDER_LIST_NETWORK_ERROR })
  })

  it('turns a malformed 200 body into an error instead of throwing', async () => {
    const malformed = { ok: true, page: null } as unknown as OrderListResult
    const outcome = await settleSellerOrderPage(Promise.resolve(malformed), NOW)
    expect(outcome).toEqual({ ok: false, error: ORDER_LIST_MALFORMED_ERROR })
  })

  it('turns a malformed order item into an error instead of throwing', async () => {
    const malformed = { ok: true, page: page([{ id: 'x' } as unknown as OrderListItem]) } as OrderListResult
    const outcome = await settleSellerOrderPage(Promise.resolve(malformed), NOW)
    expect(outcome).toEqual({ ok: false, error: ORDER_LIST_MALFORMED_ERROR })
  })
})
