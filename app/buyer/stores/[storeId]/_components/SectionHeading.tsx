export type SectionHeadingProps = { title: string; aside?: React.ReactNode }

export function SectionHeading({ title, aside }: SectionHeadingProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="font-display font-bold text-[19px] text-(--ink-0)">{title}</h2>
      {aside}
    </div>
  )
}
