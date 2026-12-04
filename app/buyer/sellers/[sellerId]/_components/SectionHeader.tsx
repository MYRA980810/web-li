import { ChevronRightIcon } from './SellerProfileIcons'

export type SectionHeaderProps = {
  title: string
  /** Both omitted: header without an action. */
  actionLabel?: string
  onAction?: () => void
}

export function SectionHeader({ title, actionLabel, onAction }: SectionHeaderProps) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <h2 className="font-display font-extrabold text-[20px] text-(--ink-0)">{title}</h2>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center gap-0.5 text-[13px] font-semibold text-brand-400 transition-colors hover:text-brand-300"
        >
          {actionLabel}
          <ChevronRightIcon size={14} />
        </button>
      )}
    </div>
  )
}
