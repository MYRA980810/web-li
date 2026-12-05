import Link from 'next/link'

export function StoreNotFound() {
  return (
    <div className="flex flex-col items-center gap-6 pt-20 px-5 text-center">
      <span className="text-[48px] opacity-40">🏬</span>
      <div className="flex flex-col gap-2">
        <p className="text-[18px] font-semibold text-(--ink-0)">Tienda no encontrada</p>
        <p className="text-[14px] text-(--ink-3)">Esta tienda ya no está disponible.</p>
      </div>
      <Link href="/buyer/buscar" className="live-launch-btn text-[14px]">Volver a Tiendas</Link>
    </div>
  )
}
