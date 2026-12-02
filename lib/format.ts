export function formatMxn(amount: number): string {
  return `$${amount.toLocaleString('es-MX')}`
}

/** MXN amount rounded to whole pesos, e.g. `$1,235`. */
export function formatMxnWhole(amount: number): string {
  return `$${amount.toLocaleString('es-MX', { maximumFractionDigits: 0 })}`
}
