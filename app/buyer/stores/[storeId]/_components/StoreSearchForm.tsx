'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { catalogHref } from '../_lib/storeShowcase'

export type StoreSearchFormProps = { storeId: string; storeName: string }

/** Store-scoped search; submitting opens the catalog filtered by the query. */
export function StoreSearchForm({ storeId, storeName }: StoreSearchFormProps) {
  const router = useRouter()
  const [query, setQuery] = useState('')

  return (
    <form
      role="search"
      className="buyer-search-bar"
      onSubmit={(e) => {
        e.preventDefault()
        router.push(catalogHref(storeId, { q: query }))
      }}
    >
      <span className="shrink-0" aria-hidden="true">🔍</span>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={`Buscar en ${storeName}`}
        aria-label={`Buscar en ${storeName}`}
        enterKeyHint="search"
        className="flex-1 bg-transparent outline-none text-[14px] text-(--ink-0) placeholder:text-(--ink-3) min-w-0"
      />
    </form>
  )
}
