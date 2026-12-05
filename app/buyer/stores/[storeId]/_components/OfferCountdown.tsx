'use client'

import { useCountdown } from '@/hooks/useCountdown'
import { formatClock, padTwo, splitDuration } from '../_lib/countdown'
import { getMockOfferEndsAt } from '../_lib/storeShowcaseMocks'

/** Remaining ms until the offers end; null during SSR/hydration. */
function useOfferRemaining(): number | null {
  const now = useCountdown(1000)
  return now == null ? null : getMockOfferEndsAt(now) - now
}

export function OfferCountdownPill() {
  const remaining = useOfferRemaining()
  return (
    <span className="flex items-center gap-2 text-[12px] text-brand-300">
      Termina en
      <span className="font-mono font-bold text-[13px] text-(--ink-0) rounded-md border border-brand-400/60 bg-brand-500/10 px-2 py-0.5">
        {remaining == null ? '--:--:--' : formatClock(remaining)}
      </span>
    </span>
  )
}

export function OfferCountdownBoxes() {
  const remaining = useOfferRemaining()
  const parts = remaining == null ? null : splitDuration(remaining)
  const boxes: { label: string; value: number | undefined }[] = [
    { label: 'horas', value: parts?.hours },
    { label: 'min', value: parts?.minutes },
    { label: 'seg', value: parts?.seconds },
  ]
  return (
    <div className="flex gap-2.5" role="timer" aria-label={remaining == null ? 'Calculando tiempo restante' : `Termina en ${formatClock(remaining)}`}>
      {boxes.map((b) => (
        <div key={b.label} className="flex flex-col items-center gap-0.5 min-w-14 rounded-xl border border-(--line) bg-black/35 px-3 py-2">
          <span className="font-mono font-bold text-[24px] leading-none text-(--ink-0)">
            {b.value == null ? '--' : padTwo(b.value)}
          </span>
          <span className="text-[10px] text-(--ink-3)">{b.label}</span>
        </div>
      ))}
    </div>
  )
}
