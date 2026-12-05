import { BackButton } from './BackButton'
import { CartIconButton } from './CartIconButton'

export type StoreSubpageHeaderProps = {
  title: string
  subtitle: string
  backHref: string
}

/** Sticky header for store sub-pages (catalog, offers): back to the store, title, cart. */
export function StoreSubpageHeader({ title, subtitle, backHref }: StoreSubpageHeaderProps) {
  return (
    <header className="buyer-store-top-bar gap-3">
      <BackButton fallbackHref={backHref} ariaLabel="Volver a la tienda" />
      <div className="flex-1 min-w-0 flex flex-col">
        <h1 className="font-display font-bold text-[18px] text-(--ink-0) truncate">{title}</h1>
        <span className="text-[12px] text-(--ink-3) truncate">{subtitle}</span>
      </div>
      <CartIconButton />
    </header>
  )
}
