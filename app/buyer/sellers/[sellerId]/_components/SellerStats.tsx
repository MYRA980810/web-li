import type { SellerStatItem } from '../_lib/sellerStats'

export type SellerStatsProps = {
  /** Only known stats (see buildSellerStats); empty renders nothing. */
  items: SellerStatItem[]
}

const GRID_COLS: Record<number, string> = { 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4' }

export function SellerStats({ items }: SellerStatsProps) {
  if (items.length === 0) return null

  return (
    <dl
      className={`grid ${GRID_COLS[items.length] ?? 'grid-cols-4'} divide-x divide-(--line-strong) rounded-2xl border border-(--line) bg-white/[0.03] py-3.5`}
    >
      {items.map((s) => (
        <div key={s.id} className="flex flex-col items-center gap-0.5 px-2 text-center">
          <dt className="order-last text-[11px] font-semibold text-(--ink-3)">{s.label}</dt>
          <dd className={`font-display font-extrabold text-[22px] leading-tight ${s.accent ? 'text-brand-400' : 'text-(--ink-0)'}`}>
            {s.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
