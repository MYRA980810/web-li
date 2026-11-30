'use client'

import { useEffect, useState } from 'react'
import { getSellerOrders, type OrderListResult } from '@/lib/orderActions'
import type { OrderListFilters } from '@/lib/orderList'
import { appendOrderPage, toSellerOrderView, type SellerOrderView } from '@/lib/sellerOrderView'

type ListState = {
  filters: OrderListFilters
  attempt: number
  orders: SellerOrderView[]
  nextPage: number
  hasMore: boolean
  error: string | null
  loadingMore: boolean
}

const NETWORK_ERROR: OrderListResult = { ok: false, error: 'No se pudo conectar con el servidor', code: null }

function fetchPage(filters: OrderListFilters, page: number): Promise<OrderListResult> {
  return getSellerOrders({ ...filters, page }).catch(() => NETWORK_ERROR)
}

/** Paged seller orders. `filters` must be referentially stable: a new object
 * reloads from page 0. `loading` is true until the first page arrives. */
export function useSellerOrderList(filters: OrderListFilters) {
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<ListState | null>(null)

  useEffect(() => {
    let cancelled = false
    fetchPage(filters, 0).then((res) => {
      if (cancelled) return
      const base = { filters, attempt, loadingMore: false }
      setState(
        res.ok
          ? { ...base, orders: res.page.content.map((o) => toSellerOrderView(o, new Date())), nextPage: res.page.number + 1, hasMore: !res.page.last, error: null }
          : { ...base, orders: [], nextPage: 0, hasMore: false, error: res.error },
      )
    })
    return () => {
      cancelled = true
    }
  }, [filters, attempt])

  const current = state && state.filters === filters && state.attempt === attempt ? state : null

  function loadMore() {
    if (!current || !current.hasMore || current.loadingMore) return
    setState({ ...current, loadingMore: true, error: null })
    fetchPage(filters, current.nextPage).then((res) => {
      setState((s) => {
        if (!s || s.filters !== filters || s.attempt !== attempt) return s
        if (!res.ok) return { ...s, loadingMore: false, error: res.error }
        const incoming = res.page.content.map((o) => toSellerOrderView(o, new Date()))
        return { ...s, loadingMore: false, orders: appendOrderPage(s.orders, incoming), nextPage: res.page.number + 1, hasMore: !res.page.last }
      })
    })
  }

  return {
    orders: current?.orders ?? [],
    loading: current === null,
    loadingMore: current?.loadingMore ?? false,
    hasMore: current?.hasMore ?? false,
    error: current?.error ?? null,
    loadMore,
    retry: () => setAttempt((n) => n + 1),
  }
}
