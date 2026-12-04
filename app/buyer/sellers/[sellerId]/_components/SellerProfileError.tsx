'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Ambient } from '@/components/Ambient'

/** The seller identity lookup failed (5xx / network): the only part of the
 * profile that cannot degrade. Retry re-runs the server render. */
export function SellerProfileError() {
  const router = useRouter()
  const [retrying, startRetry] = useTransition()

  return (
    <>
      <Ambient />
      <main className="stage screen-enter mx-auto flex min-h-svh max-w-xl flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="font-display font-extrabold text-[22px] text-(--ink-0)">No pudimos cargar este perfil</h1>
        <p className="text-[14px] text-(--ink-2)">Revisa tu conexión e inténtalo de nuevo.</p>
        <div className="flex w-full max-w-xs gap-3">
          <button type="button" onClick={() => router.back()} className="buyer-message-btn flex-1 min-h-12">
            Volver
          </button>
          <button
            type="button"
            onClick={() => startRetry(() => router.refresh())}
            disabled={retrying}
            className="buyer-follow-btn flex-1 min-h-12"
          >
            {retrying ? 'Cargando…' : 'Reintentar'}
          </button>
        </div>
      </main>
    </>
  )
}
