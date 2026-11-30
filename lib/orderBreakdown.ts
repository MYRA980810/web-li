// Price breakdown rows for a server order (OrderResponse or a checkout result).
// Every amount comes from the server: total = productsSubtotal + shippingTotal
// + serviceFee. Products are never derived as total − fee.

export type OrderAmounts = {
  productsSubtotal?: number | null
  shippingTotal?: number | null
  /** Effective fee: 0 for CANCELLED orders or when nothing is left to pay. */
  serviceFee?: number | null
  total?: number | null
}

export type BreakdownRowKey = 'products' | 'shipping' | 'service' | 'total'

export type BreakdownRow = {
  key: BreakdownRowKey
  label: string
  amount: number
}

const isPositive = (value: number | null | undefined): value is number => typeof value === 'number' && value > 0

/** Rows to render, in display order. Empty when there is no total (failed
 * checkout result). Shipping and service rows only appear when they charge
 * something; the products row only when the server sent productsSubtotal. */
export function orderBreakdownRows(amounts: OrderAmounts): BreakdownRow[] {
  const { productsSubtotal, shippingTotal, serviceFee, total } = amounts
  if (typeof total !== 'number') return []

  const rows: BreakdownRow[] = []
  if (typeof productsSubtotal === 'number') rows.push({ key: 'products', label: 'Productos', amount: productsSubtotal })
  if (isPositive(shippingTotal)) rows.push({ key: 'shipping', label: 'Envío', amount: shippingTotal })
  if (isPositive(serviceFee)) rows.push({ key: 'service', label: 'Servicio', amount: serviceFee })
  rows.push({ key: 'total', label: 'Total', amount: total })
  return rows
}
