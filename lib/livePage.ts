// Defensive parser for the paged `GET /api/lives?sellerId=&status=&page=&size=`
// response (Spring Page, handoff PR E #53). Pure and isomorphic: kept out of
// liveActions.ts because a 'use server' module can only export async functions.

import type { LiveResponse } from './liveActions'

export type LivePage = {
  content: LiveResponse[]
  totalElements: number
  totalPages: number
  /** 0-based page index. */
  number: number
  size: number
  last: boolean
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0
}

function isLive(value: unknown): value is LiveResponse {
  return isRecord(value) && typeof value.id === 'string' && typeof value.title === 'string'
}

/** Null when the body is not a page (e.g. the un-paged plain array). Malformed
 * items are dropped instead of failing the whole page. */
export function parseLivePage(data: unknown): LivePage | null {
  if (!isRecord(data) || !Array.isArray(data.content)) return null
  const { totalElements, totalPages, number, size } = data
  if (!isCount(totalElements) || !isCount(totalPages) || !isCount(number) || !isCount(size)) return null

  return {
    content: data.content.filter(isLive),
    totalElements,
    totalPages,
    number,
    size,
    last: typeof data.last === 'boolean' ? data.last : number + 1 >= totalPages,
  }
}
