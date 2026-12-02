export type SellerStatsProps = {
  rating: number
  reviewCount: number
  livesCount: number
}

export function SellerStats({ rating, reviewCount, livesCount }: SellerStatsProps) {
  const stats = [
    { value: `${rating.toFixed(1)} ★`, label: 'Calificación', accent: false },
    { value: reviewCount.toLocaleString('es-MX'), label: 'Reseñas', accent: false },
    { value: livesCount.toLocaleString('es-MX'), label: 'Lives realizados', accent: true },
  ]

  return (
    <dl className="grid grid-cols-3 divide-x divide-(--line-strong) rounded-2xl border border-(--line) bg-white/[0.03] py-3.5">
      {stats.map((s) => (
        <div key={s.label} className="flex flex-col items-center gap-0.5 px-2 text-center">
          <dt className="order-last text-[11px] font-semibold text-(--ink-3)">{s.label}</dt>
          <dd className={`font-display font-extrabold text-[22px] leading-tight ${s.accent ? 'text-brand-400' : 'text-(--ink-0)'}`}>
            {s.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
