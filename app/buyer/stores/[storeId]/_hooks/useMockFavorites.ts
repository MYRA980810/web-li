'use client'

import { useCallback, useMemo, useSyncExternalStore } from 'react'
import { MOCK_FAVORITES_STORAGE_KEY, parseMockFavorites, toggleMockFavorite } from '../_lib/storeShowcaseMocks'

// MOCK: backend field missing — see Notion "Fix pendientes — Frontend".
// Client-only favorites backed by localStorage; swap for a favorites API later.

const CHANGE_EVENT = 'livento:mock-favorites-change'

function subscribe(onChange: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === MOCK_FAVORITES_STORAGE_KEY) onChange()
  }
  window.addEventListener('storage', onStorage)
  window.addEventListener(CHANGE_EVENT, onChange)
  return () => {
    window.removeEventListener('storage', onStorage)
    window.removeEventListener(CHANGE_EVENT, onChange)
  }
}

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(MOCK_FAVORITES_STORAGE_KEY)
  } catch {
    return null
  }
}

const getServerSnapshot = (): null => null

export function useMockFavorites() {
  const raw = useSyncExternalStore(subscribe, readRaw, getServerSnapshot)
  const ids = useMemo(() => new Set(parseMockFavorites(raw)), [raw])

  const toggle = useCallback((productId: string) => {
    const next = toggleMockFavorite(parseMockFavorites(readRaw()), productId)
    try {
      window.localStorage.setItem(MOCK_FAVORITES_STORAGE_KEY, JSON.stringify(next))
    } catch {
      return
    }
    window.dispatchEvent(new Event(CHANGE_EVENT))
  }, [])

  const isFavorite = useCallback((productId: string) => ids.has(productId), [ids])

  return { isFavorite, toggle }
}
