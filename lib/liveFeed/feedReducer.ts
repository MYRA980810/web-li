// Pure application of SSE frames to the local feed (handoff §4, §5.2).

import { z } from 'zod'
import { preserveSellerAvatars } from '@/lib/sellerAvatars'
import type { FeedState, LiveFeedCard, SseMessage } from './types'

export const EMPTY_FEED: FeedState = { version: null, cards: new Map(), counts: [] }

// Mirrors LiveFeedCardResponse. Zod strips undeclared keys, so every field the
// UI reads must be listed. Cards are validated one by one: an invalid card is
// dropped, never the whole frame (a rejected frame means a reconnect).
//
// Required: `id` (key + player link), `sellerId` (avatar lookup, seller key),
// `title` (card text, image alt, search) and `startedAt` (the feed's sort key).
// Lenient: fields the card renders without. Omitted/null `sellerName`,
// `thumbnailUrl` and `categoryId` become null (backend NON_NULL may omit them),
// a missing `currentViewers` becomes 0. `sellerAvatarUrl` stays optional: SSE
// events omit it and preserveSellerAvatars fills it from known cards.
const cardSchema = z.object({
  id: z.string(),
  sellerId: z.string(),
  title: z.string(),
  sellerName: z.string().nullish().transform((v) => v ?? null),
  sellerAvatarUrl: z.string().nullable().optional(),
  thumbnailUrl: z.string().nullish().transform((v) => v ?? null),
  currentViewers: z.number().nullish().transform((v) => v ?? 0),
  startedAt: z.string(),
  categoryId: z.string().nullish().transform((v) => v ?? null),
})

const countsSchema = z.array(z.object({ categoryId: z.string(), count: z.number() }))

const snapshotSchema = z.object({
  version: z.number(),
  cards: z.array(z.unknown()),
  counts: countsSchema,
})

const addedSchema = z.object({ type: z.literal('live-added'), seq: z.number(), card: z.unknown(), counts: countsSchema })
const removedSchema = z.object({
  type: z.literal('live-removed'),
  seq: z.number(),
  liveId: z.string(),
  counts: countsSchema,
})

/**
 * Malformed data found in a frame. Only the shape of the problem, never card
 * contents, so it is safe to log.
 */
export type FeedParseIssue = {
  frame: string
  /** Cards dropped; 0 when the whole frame was rejected. */
  dropped: number
  /** First zod issue path (relative to the card for dropped cards), or '(json)'. */
  path: string
}

export type ApplyResult =
  /** Comment block (:connected / :ping), unknown event or duplicate seq. */
  | { kind: 'ignored' }
  | { kind: 'snapshot'; state: FeedState; issue?: FeedParseIssue }
  | { kind: 'added'; state: FeedState; liveId: string }
  | { kind: 'removed'; state: FeedState; liveId: string }
  /** In-order live-added whose card was invalid: version and counts applied, card skipped. */
  | { kind: 'skipped'; state: FeedState; issue: FeedParseIssue }
  /** Never carries the frame's seq: it must not be used as a version. */
  | { kind: 'resync'; retryMs?: number }
  /** Missed events, no base version, or an unparseable frame: reconnect for a snapshot. */
  | { kind: 'gap'; issue?: FeedParseIssue }

type Parsed<T> = { ok: true; data: T } | { ok: false; path: string }

function issuePath(error: z.ZodError): string {
  return error.issues[0]?.path.map(String).join('.') ?? ''
}

function parse<T>(schema: z.ZodType<T>, data: string): Parsed<T> {
  let json: unknown
  try {
    json = JSON.parse(data)
  } catch {
    return { ok: false, path: '(json)' }
  }
  const result = schema.safeParse(json)
  return result.success ? { ok: true, data: result.data } : { ok: false, path: issuePath(result.error) }
}

/** Keeps the valid cards; reports how many were dropped and the first reason. */
function parseCards(raw: readonly unknown[], frame: string): { cards: LiveFeedCard[]; issue?: FeedParseIssue } {
  const cards: LiveFeedCard[] = []
  let dropped = 0
  let firstPath: string | undefined
  for (const item of raw) {
    const result = cardSchema.safeParse(item)
    if (result.success) {
      cards.push(result.data)
    } else {
      dropped++
      firstPath ??= issuePath(result.error)
    }
  }
  return dropped === 0 ? { cards } : { cards, issue: { frame, dropped, path: firstPath ?? '' } }
}

/** Applies one SSE message. Never mutates `state`. */
export function applyFeedMessage(state: FeedState, msg: SseMessage): ApplyResult {
  switch (msg.event) {
    case 'snapshot': {
      const s = parse(snapshotSchema, msg.data)
      if (!s.ok) return { kind: 'gap', issue: { frame: msg.event, dropped: 0, path: s.path } }
      const { cards: fresh, issue } = parseCards(s.data.cards, msg.event)
      // Always a full replacement — including a version lower than ours (e.g.
      // version 0 right after a Redis flush, until the snapshot is rebuilt).
      // A card without an avatar keeps the one already known for its seller.
      const cards = preserveSellerAvatars([...state.cards.values()], fresh)
      const next: FeedState = { version: s.data.version, cards: new Map(cards.map((c) => [c.id, c])), counts: s.data.counts }
      return issue ? { kind: 'snapshot', state: next, issue } : { kind: 'snapshot', state: next }
    }
    case 'live-added':
    case 'live-removed': {
      const parsed = msg.event === 'live-added' ? parse(addedSchema, msg.data) : parse(removedSchema, msg.data)
      if (!parsed.ok) return { kind: 'gap', issue: { frame: msg.event, dropped: 0, path: parsed.path } }
      const e = parsed.data
      if (state.version === null) return { kind: 'gap' }
      if (e.seq <= state.version) return { kind: 'ignored' }
      if (e.seq !== state.version + 1) return { kind: 'gap' }

      const cards = new Map(state.cards)
      if (e.type === 'live-added') {
        const { cards: [fresh], issue } = parseCards([e.card], msg.event)
        // A bad card must not cost the sequence: skipping it keeps the base
        // trusted, whereas a gap would reconnect and could loop on every event.
        if (!fresh || issue) {
          return {
            kind: 'skipped',
            state: { version: e.seq, cards, counts: e.counts },
            issue: issue ?? { frame: msg.event, dropped: 1, path: '' },
          }
        }
        const previous = cards.get(fresh.id)
        // live-added never carries the avatar; keep the one known for its seller.
        const [card] = preserveSellerAvatars([...state.cards.values()], [fresh])
        // live-added always carries currentViewers 0; keep the known value.
        cards.set(card.id, previous ? { ...card, currentViewers: previous.currentViewers } : card)
        return { kind: 'added', liveId: card.id, state: { version: e.seq, cards, counts: e.counts } }
      }
      cards.delete(e.liveId)
      return { kind: 'removed', liveId: e.liveId, state: { version: e.seq, cards, counts: e.counts } }
    }
    case 'resync':
      return msg.retry !== undefined ? { kind: 'resync', retryMs: msg.retry } : { kind: 'resync' }
    default:
      return { kind: 'ignored' }
  }
}

/** Newest first, optionally filtered by category (the stream is never filtered server-side). */
export function selectCards(state: FeedState, categoryId?: string | null): LiveFeedCard[] {
  const all = [...state.cards.values()]
  const filtered = categoryId ? all.filter((c) => c.categoryId === categoryId) : all
  return filtered.sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt))
}
