import { formatMonthYear, zonedParts } from './sellerProfileFormat'
import type { SellerPastLiveView } from './sellerProfileView'

export type PastLivesMonthGroup = {
  /** "2026-11" — stable React key. */
  key: string
  /** "Noviembre 2026" */
  label: string
  /** "7 lives" */
  countLabel: string
  /** Newest first. */
  lives: SellerPastLiveView[]
}

/** Groups past lives by calendar month (Mexico City time), newest month and newest live first. */
export function groupLivesByMonth(lives: readonly SellerPastLiveView[]): PastLivesMonthGroup[] {
  const sorted = [...lives].sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt))
  const groups: PastLivesMonthGroup[] = []
  const byKey = new Map<string, PastLivesMonthGroup>()

  for (const live of sorted) {
    const { year, month } = zonedParts(live.startedAt)
    const key = `${year}-${String(month).padStart(2, '0')}`
    let group = byKey.get(key)
    if (!group) {
      group = { key, label: formatMonthYear(year, month), countLabel: '', lives: [] }
      byKey.set(key, group)
      groups.push(group)
    }
    group.lives.push(live)
  }

  for (const group of groups) {
    group.countLabel = group.lives.length === 1 ? '1 live' : `${group.lives.length} lives`
  }
  return groups
}
