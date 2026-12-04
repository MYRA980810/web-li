import Link from 'next/link'
import type { SellerStoreView } from '../_lib/sellerProfileView'

export type SellerStoreLinkProps = {
  store: SellerStoreView
}

const UNAVAILABLE_COPY: Record<'deactivated' | 'suspended', string> = {
  deactivated: 'Esta tienda ya no está disponible',
  suspended: 'Tienda suspendida',
}

export function SellerStoreLink({ store }: SellerStoreLinkProps) {
  if (store.status === 'deactivated' || store.status === 'suspended' || !store.href) {
    const copy = store.status === 'suspended' ? UNAVAILABLE_COPY.suspended : UNAVAILABLE_COPY.deactivated
    return (
      <div className="flex flex-col gap-0.5 rounded-2xl border border-(--line) bg-white/[0.03] px-4 py-3">
        <span className="text-[13px] font-bold text-(--ink-2) truncate">{store.name}</span>
        <span className="text-[12px] text-(--ink-3)">{copy}</span>
      </div>
    )
  }

  const paused = store.status === 'paused'

  return (
    // .buyer-message-btn is unlayered CSS (a column flexbox), so the row layout needs `!`.
    <Link href={store.href} className="buyer-message-btn min-h-12 flex-row! justify-between! gap-3!">
      <span className="flex min-w-0 flex-col items-start gap-0.5">
        <span className="max-w-full truncate">{store.name}</span>
        {paused && <span className="text-[11px] font-semibold text-(--ink-3)">En pausa · no acepta compras por ahora</span>}
      </span>
      <span className="shrink-0 text-[12px] text-brand-300">Ver tienda →</span>
    </Link>
  )
}
