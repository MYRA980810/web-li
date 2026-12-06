'use server'

import { createLiveSchema, type CreateLiveInput } from './schemas'
import { API, parseProblemDetail, parseProblem, requireToken, getToken, isNextInternalError, fetchWithAuth } from './fetchWithAuth'
import { parseChatBans, type ChatBan } from './liveChat/chatBans'
import { parseIvsChatTokenBody } from './liveChat/chatToken'
import { CHAT_NETWORK_ERROR } from './liveChat/chatErrors'
import { parseLivePage, type LivePage } from './livePage'
import { isSessionRetryError, sessionRetryResult, type SessionRetryResult } from './auth/sessionRetry'

// ─── Types ────────────────────────────────────────────────────────────────────

export type LiveResponse = {
  id: string
  sellerId: string
  title: string
  status: 'SCHEDULED' | 'LIVE' | 'RECONNECTING' | 'ENDED' | 'CANCELLED'
  agoraChannelId: string | null
  thumbnailUrl: string | null
  scheduledAt: string | null
  startedAt: string | null
  endedAt: string | null
  peakViewers: number
  displayDurationSeconds: number
  createdAt: string
  ivsPlaybackUrl: string | null
  categoryId: string | null
  /** "ivs" iff the live has an IVS chat room (created at /start, so SCHEDULED
   * lives are always "agora"). Missing → treat as "agora". */
  chatProvider?: ChatProvider
}

export type ChatProvider = 'ivs' | 'agora'

// ─── createLive ───────────────────────────────────────────────────────────────

export type CreateLiveResult =
  | { ok: true;  live: LiveResponse }
  | { ok: false; error: string }
  | SessionRetryResult

export async function createLive(input: CreateLiveInput): Promise<CreateLiveResult> {
  const parsed = createLiveSchema.safeParse(input)
  if (!parsed.success) {
    const first = Object.values(parsed.error.flatten().fieldErrors).flat()[0]
    return { ok: false, error: first ?? 'Datos inválidos' }
  }

  const token = await requireToken()

  let res: Response
  try {
    res = await fetchWithAuth(`${API}/api/lives`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title:                  parsed.data.title,
        displayDurationSeconds: parsed.data.displayDurationSeconds,
        categoryId:             parsed.data.categoryId,
        ...(parsed.data.scheduledAt  ? { scheduledAt: parsed.data.scheduledAt } : {}),
        ...(parsed.data.thumbnailUrl ? { thumbnailUrl: parsed.data.thumbnailUrl } : {}),
      }),
    }, token)
  } catch (err) {
    if (isNextInternalError(err)) throw err
    if (isSessionRetryError(err)) return sessionRetryResult()
    return { ok: false, error: 'No se pudo conectar con el servidor' }
  }

  if (!res.ok) {
    const error = await parseProblemDetail(res)
    return { ok: false, error }
  }

  const live = await res.json()
  return { ok: true, live: live as LiveResponse }
}

// ─── uploadLiveThumbnail ────────────────────────────────────────────────────────

export type UploadLiveThumbnailResult =
  | { ok: true;  url: string }
  | { ok: false; error: string }
  | SessionRetryResult

export async function uploadLiveThumbnail(file: File): Promise<UploadLiveThumbnailResult> {
  const token = await requireToken()

  const mediaForm = new FormData()
  mediaForm.append('files', file)
  mediaForm.append('context', 'lives')

  let res: Response
  try {
    res = await fetchWithAuth(`${API}/api/media/images/batch`, {
      method: 'POST',
      body: mediaForm,
    }, token)
  } catch (err) {
    if (isNextInternalError(err)) throw err
    if (isSessionRetryError(err)) return sessionRetryResult()
    return { ok: false, error: 'No se pudo subir la imagen' }
  }

  if (!res.ok) {
    const error = await parseProblemDetail(res)
    return { ok: false, error }
  }

  const media = (await res.json()) as { urls: string[] }
  const url = media.urls[0]
  if (!url) return { ok: false, error: 'No se pudo subir la imagen' }

  return { ok: true, url }
}

// ─── Live product types ───────────────────────────────────────────────────────

export type LiveProductStatus = 'AVAILABLE' | 'PINNED' | 'SOLD'

export type LiveProductApiResponse = {
  id: string
  liveId: string
  productId: string | null
  variantId: string | null
  productNameSnapshot: string
  priceSnapshot: number
  currencySnapshot: string
  stockAllocated: number
  stockSold: number
  isHot: boolean
  isPinned: boolean
  status: LiveProductStatus
  position: number
  imageUrl: string | null
}

// ─── getLiveProducts ──────────────────────────────────────────────────────────

export type GetLiveProductsResult =
  | { ok: true;  products: LiveProductApiResponse[] }
  | { ok: false; error: string }
  | SessionRetryResult

export async function getLiveProducts(liveId: string): Promise<GetLiveProductsResult> {
  const token = await requireToken()

  let res: Response
  try {
    res = await fetchWithAuth(`${API}/api/lives/${liveId}/products`, { method: 'GET' }, token)
  } catch (err) {
    if (isNextInternalError(err)) throw err
    if (isSessionRetryError(err)) return sessionRetryResult()
    return { ok: false, error: 'No se pudo conectar con el servidor' }
  }

  if (!res.ok) {
    const error = await parseProblemDetail(res)
    return { ok: false, error }
  }

  const products = await res.json()
  return { ok: true, products: products as LiveProductApiResponse[] }
}

// ─── addHotLiveProduct ────────────────────────────────────────────────────────

export type AddHotLiveProductResult =
  | { ok: true;  product: LiveProductApiResponse }
  | { ok: false; error: string }
  | SessionRetryResult

export async function addHotLiveProduct(
  liveId: string,
  fd: FormData,
): Promise<AddHotLiveProductResult> {
  const token = await requireToken()

  const name           = (fd.get('name') as string | null)?.trim() ?? ''
  const price          = parseFloat((fd.get('price') as string | null) ?? '0')
  const currency       = (fd.get('currency') as string | null) ?? 'MXN'
  const stockAllocated = parseInt((fd.get('stockAllocated') as string | null) ?? '1', 10)
  const imageFile      = fd.get('image') as File | null

  if (!name) return { ok: false, error: 'El nombre es requerido' }
  if (stockAllocated < 1) return { ok: false, error: 'El stock mínimo es 1' }

  let imageUrl: string | null = null
  if (imageFile && imageFile.size > 0) {
    const mediaForm = new FormData()
    mediaForm.append('files', imageFile)
    mediaForm.append('context', 'products')

    let mediaRes: Response
    try {
      mediaRes = await fetchWithAuth(`${API}/api/media/images/batch`, {
        method: 'POST',
        body: mediaForm,
      }, token)
    } catch (err) {
      if (isNextInternalError(err)) throw err
      if (isSessionRetryError(err)) return sessionRetryResult()
      return { ok: false, error: 'No se pudo subir la imagen' }
    }

    if (!mediaRes.ok) {
      const error = await parseProblemDetail(mediaRes)
      return { ok: false, error }
    }

    const media = (await mediaRes.json()) as { urls: string[] }
    imageUrl = media.urls[0] ?? null
  }

  let res: Response
  try {
    res = await fetchWithAuth(`${API}/api/lives/${liveId}/products/hot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, price, currency, stockAllocated, imageUrl }),
    }, token)
  } catch (err) {
    if (isNextInternalError(err)) throw err
    if (isSessionRetryError(err)) return sessionRetryResult()
    return { ok: false, error: 'No se pudo conectar con el servidor' }
  }

  if (!res.ok) {
    const error = await parseProblemDetail(res)
    return { ok: false, error }
  }

  const product = await res.json()
  return { ok: true, product: product as LiveProductApiResponse }
}

// ─── addCatalogLiveProduct ─────────────────────────────────────────────────────

export type AddCatalogLiveProductInput = {
  productId: string
  variantId: string
  /** Name, price and currency are taken server-side from the catalog. */
  stockAllocated: number
  imageUrl?: string | null
}

export type AddCatalogLiveProductResult =
  | { ok: true;  product: LiveProductApiResponse }
  | { ok: false; error: string }
  | SessionRetryResult

export async function addCatalogLiveProduct(
  liveId: string,
  input: AddCatalogLiveProductInput,
): Promise<AddCatalogLiveProductResult> {
  const token = await requireToken()

  let res: Response
  try {
    res = await fetchWithAuth(`${API}/api/lives/${liveId}/products/catalog`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    }, token)
  } catch (err) {
    if (isNextInternalError(err)) throw err
    if (isSessionRetryError(err)) return sessionRetryResult()
    return { ok: false, error: 'No se pudo conectar con el servidor' }
  }

  if (!res.ok) {
    const error = await parseProblemDetail(res)
    return { ok: false, error }
  }

  const product = await res.json()
  return { ok: true, product: product as LiveProductApiResponse }
}

// ─── pinLiveProduct ───────────────────────────────────────────────────────────

export type PinLiveProductResult =
  | { ok: true;  product: LiveProductApiResponse }
  | { ok: false; error: string }
  | SessionRetryResult

export async function pinLiveProduct(
  liveId: string,
  productId: string,
): Promise<PinLiveProductResult> {
  const token = await requireToken()

  let res: Response
  try {
    res = await fetchWithAuth(
      `${API}/api/lives/${liveId}/products/${productId}/pin`,
      { method: 'POST' },
      token,
    )
  } catch (err) {
    if (isNextInternalError(err)) throw err
    if (isSessionRetryError(err)) return sessionRetryResult()
    return { ok: false, error: 'No se pudo conectar con el servidor' }
  }

  if (!res.ok) {
    const error = await parseProblemDetail(res)
    return { ok: false, error }
  }

  const product = await res.json()
  return { ok: true, product: product as LiveProductApiResponse }
}

// ─── expirePinLiveProduct ───────────────────────────────────────────────────────

export type ExpirePinLiveProductResult =
  | { ok: true;  product: LiveProductApiResponse }
  | { ok: false; error: string }
  | SessionRetryResult

export async function expirePinLiveProduct(
  liveId: string,
  productId: string,
): Promise<ExpirePinLiveProductResult> {
  const token = await requireToken()

  let res: Response
  try {
    res = await fetchWithAuth(
      `${API}/api/lives/${liveId}/products/${productId}/expire-pin`,
      { method: 'POST' },
      token,
    )
  } catch (err) {
    if (isNextInternalError(err)) throw err
    if (isSessionRetryError(err)) return sessionRetryResult()
    return { ok: false, error: 'No se pudo conectar con el servidor' }
  }

  if (!res.ok) {
    const error = await parseProblemDetail(res)
    return { ok: false, error }
  }

  const product = await res.json()
  return { ok: true, product: product as LiveProductApiResponse }
}

// ─── endLive ──────────────────────────────────────────────────────────────────

export type EndLiveResult =
  | { ok: true;  live: LiveResponse }
  | { ok: false; error: string }
  | SessionRetryResult

export async function endLive(liveId: string): Promise<EndLiveResult> {
  const token = await requireToken()

  let res: Response
  try {
    res = await fetchWithAuth(`${API}/api/lives/${liveId}/end`, {
      method: 'POST',
    }, token)
  } catch (err) {
    if (isNextInternalError(err)) throw err
    if (isSessionRetryError(err)) return sessionRetryResult()
    return { ok: false, error: 'No se pudo conectar con el servidor' }
  }

  if (!res.ok) {
    const error = await parseProblemDetail(res)
    return { ok: false, error }
  }

  const live = await res.json()
  return { ok: true, live: live as LiveResponse }
}

// ─── getChatToken ─────────────────────────────────────────────────────────────

export type ChatTokenData = {
  token: string
  channelName: string
  appId: string
  rtmUid: string
}

export type GetChatTokenResult =
  | { ok: true;  data: ChatTokenData }
  | { ok: false; error: string }
  | SessionRetryResult

function extractSubFromJwt(jwt: string): string | null {
  try {
    const part = jwt.split('.')[1]
    if (!part) return null
    const payload = JSON.parse(Buffer.from(part, 'base64url').toString('utf8'))
    return (payload.sub as string) ?? null
  } catch {
    return null
  }
}

export async function getChatToken(liveId: string): Promise<GetChatTokenResult> {
  const token  = await requireToken()
  const rtmUid = extractSubFromJwt(token)
  if (!rtmUid) return { ok: false, error: 'No se pudo obtener la identidad del usuario' }

  let res: Response
  try {
    res = await fetchWithAuth(`${API}/api/lives/${liveId}/rtm/token`, { method: 'GET' }, token)
  } catch (err) {
    if (isNextInternalError(err)) throw err
    if (isSessionRetryError(err)) return sessionRetryResult()
    return { ok: false, error: CHAT_NETWORK_ERROR }
  }

  if (!res.ok) {
    const error = await parseProblemDetail(res)
    return { ok: false, error }
  }

  const data = (await res.json()) as { token: string; channelName: string; appId: string }
  return { ok: true, data: { ...data, rtmUid } }
}

// ─── getIvsChatToken ──────────────────────────────────────────────────────────

export type IvsChatTokenData = {
  token: string
  sessionExpirationTime: string | number | null
  tokenExpirationTime: string | number | null
  region: string
  /** False for a buyer banned by the seller: the token is receive-only. */
  canSend: boolean
  /** Current user's id (JWT sub) — equals the IVS `sender.userId` of own messages. */
  userId: string
}

/** On failure `status` is the HTTP status (0 = network failure) and `code` the
 * ProblemDetail code, so the caller can tell retryable from terminal errors. */
export type GetIvsChatTokenResult =
  | { ok: true;  data: IvsChatTokenData }
  | { ok: false; status: number; code: string | null; error: string }

/** IVS Chat tokens are single-use: request a fresh one on every (re)connect. */
export async function getIvsChatToken(liveId: string): Promise<GetIvsChatTokenResult> {
  const token  = await requireToken()
  const userId = extractSubFromJwt(token)
  if (!userId) return { ok: false, status: 401, code: null, error: 'No se pudo obtener la identidad del usuario' }

  let res: Response
  try {
    res = await fetchWithAuth(
      `${API}/api/lives/${encodeURIComponent(liveId)}/chat/token`,
      { method: 'GET', cache: 'no-store' },
      token,
    )
  } catch (err) {
    if (isNextInternalError(err)) throw err
    return { ok: false, status: 0, code: null, error: CHAT_NETWORK_ERROR }
  }

  if (!res.ok) {
    const { message, code } = await parseProblem(res)
    return { ok: false, status: res.status, code, error: message }
  }

  const data = parseIvsChatTokenBody(await res.json().catch(() => null), userId)
  if (!data) return { ok: false, status: 502, code: null, error: 'Respuesta inválida del servidor de chat' }
  return { ok: true, data }
}

// ─── IVS chat moderation (SELLER, owner of the live) ─────────────────────────

/** `notice`: the action was committed but a side effect failed (shown softly). */
export type ChatModerationResult =
  | { ok: true; notice?: string }
  | { ok: false; error: string }
  | SessionRetryResult

const MAX_BAN_REASON_LENGTH = 256
const MAX_CHAT_MESSAGE_ID_LENGTH = 128

/** `committed`: an error status that still means the action was persisted. */
async function sendChatModerationRequest(
  url: string,
  init: RequestInit,
  committed?: { status: number; notice: string },
): Promise<ChatModerationResult> {
  const token = await requireToken()

  let res: Response
  try {
    res = await fetchWithAuth(url, init, token)
  } catch (err) {
    if (isNextInternalError(err)) throw err
    if (isSessionRetryError(err)) return sessionRetryResult()
    return { ok: false, error: CHAT_NETWORK_ERROR }
  }

  if (res.ok) return { ok: true }
  if (committed && res.status === committed.status) return { ok: true, notice: committed.notice }
  return { ok: false, error: await parseProblemDetail(res) }
}

/** Idempotent; also disconnects the user from the room. Bans are per seller.
 * 503 = the ban is committed but disconnecting the user from IVS failed. */
export async function banChatUser(liveId: string, userId: string, reason?: string): Promise<ChatModerationResult> {
  const trimmed = reason?.trim().slice(0, MAX_BAN_REASON_LENGTH)
  return sendChatModerationRequest(
    `${API}/api/lives/${encodeURIComponent(liveId)}/chat/bans`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(trimmed ? { userId, reason: trimmed } : { userId }),
    },
    { status: 503, notice: 'Usuario bloqueado. Puede tardar unos segundos en salir del chat.' },
  )
}

/** Idempotent: 204 even if the user was not banned. */
export async function unbanChatUser(liveId: string, userId: string): Promise<ChatModerationResult> {
  return sendChatModerationRequest(
    `${API}/api/lives/${encodeURIComponent(liveId)}/chat/bans/${encodeURIComponent(userId)}`,
    { method: 'DELETE' },
  )
}

export type ListChatBansResult =
  | { ok: true; bans: ChatBan[] }
  | { ok: false; error: string }
  | SessionRetryResult

/** Active bans of the live's seller, newest first.
 * PENDING backend: until GET ships it answers 404/405, reported as an error. */
export async function listChatBans(liveId: string): Promise<ListChatBansResult> {
  const token = await requireToken()

  let res: Response
  try {
    res = await fetchWithAuth(
      `${API}/api/lives/${encodeURIComponent(liveId)}/chat/bans`,
      { method: 'GET', cache: 'no-store' },
      token,
    )
  } catch (err) {
    if (isNextInternalError(err)) throw err
    if (isSessionRetryError(err)) return sessionRetryResult()
    return { ok: false, error: CHAT_NETWORK_ERROR }
  }

  if (res.status === 404 || res.status === 405) {
    return { ok: false, error: 'La lista de bloqueados aún no está disponible' }
  }
  if (!res.ok) return { ok: false, error: await parseProblemDetail(res) }

  const body: unknown = await res.json().catch(() => null)
  return { ok: true, bans: parseChatBans(body) }
}

/** `messageId` is the IVS message id (ChatMessage.providerMessageId). */
export async function deleteChatMessage(liveId: string, messageId: string): Promise<ChatModerationResult> {
  if (!messageId || messageId.length > MAX_CHAT_MESSAGE_ID_LENGTH) {
    return { ok: false, error: 'Mensaje inválido' }
  }
  return sendChatModerationRequest(
    `${API}/api/lives/${encodeURIComponent(liveId)}/chat/messages/${encodeURIComponent(messageId)}`,
    { method: 'DELETE' },
  )
}

// ─── getLiveFeedToken ─────────────────────────────────────────────────────────

export type FeedTokenData = {
  token: string
  channelName: string
  appId: string
  rtmUid: string
}

export type GetLiveFeedTokenResult =
  | { ok: true;  data: FeedTokenData }
  | { ok: false; error: string }
  | SessionRetryResult

/** RTM login token for the global "lives-feed" broadcast channel — unlike
 * getChatToken, not tied to a specific live, any authenticated user browsing
 * the explorer can request one. */
export async function getLiveFeedToken(): Promise<GetLiveFeedTokenResult> {
  const token  = await requireToken()
  const rtmUid = extractSubFromJwt(token)
  if (!rtmUid) return { ok: false, error: 'No se pudo obtener la identidad del usuario' }

  let res: Response
  try {
    res = await fetchWithAuth(`${API}/api/lives/rtm/feed-token`, { method: 'GET' }, token)
  } catch (err) {
    if (isNextInternalError(err)) throw err
    if (isSessionRetryError(err)) return sessionRetryResult()
    return { ok: false, error: 'No se pudo conectar con el servidor' }
  }

  if (!res.ok) {
    const error = await parseProblemDetail(res)
    return { ok: false, error }
  }

  const data = (await res.json()) as { token: string; channelName: string; appId: string }
  return { ok: true, data: { ...data, rtmUid } }
}

// ─── getChatHistory ───────────────────────────────────────────────────────────

/** History is returned newest-first; `before` is an exclusive ISO cursor. */
export type ChatHistoryMessage = {
  id: string
  /** Provider message id (IVS for IVS-era rows, Agora for older ones). Never
   * null; equals the IVS realtime message id, so it is the dedupe key. */
  providerMessageId: string
  userId: string
  username: string
  content: string
  sentAt: string
}

export type GetChatHistoryResult =
  | { ok: true;  messages: ChatHistoryMessage[] }
  | { ok: false; error: string }
  | SessionRetryResult

export async function getChatHistory(liveId: string, limit = 50, before?: string): Promise<GetChatHistoryResult> {
  const token = await requireToken()

  const params = new URLSearchParams({ limit: String(Math.min(Math.max(1, limit), 100)) })
  if (before) params.set('before', before)

  let res: Response
  try {
    res = await fetchWithAuth(
      `${API}/api/lives/${liveId}/rtm/history?${params}`,
      { method: 'GET' },
      token,
    )
  } catch (err) {
    if (isNextInternalError(err)) throw err
    if (isSessionRetryError(err)) return sessionRetryResult()
    return { ok: false, error: CHAT_NETWORK_ERROR }
  }

  if (!res.ok) {
    const error = await parseProblemDetail(res)
    return { ok: false, error }
  }

  const messages = (await res.json()) as ChatHistoryMessage[]
  return { ok: true, messages }
}

// ─── getLivesBySeller ─────────────────────────────────────────────────────────

export type GetLivesBySellerResult =
  | { ok: true;  lives: LiveResponse[] }
  | { ok: false; error: string }
  | SessionRetryResult

/**
 * Lists the authenticated seller's lives, optionally filtered by status.
 * The sellerId required by the backend contract is derived from the JWT `sub`
 * claim (same technique as getChatToken's rtmUid) rather than taken as a
 * parameter — this keeps the call site simple and doesn't depend on the
 * seller having a store yet (lives can exist under SELLER_PROFILE context).
 */
export async function getLivesBySeller(status?: LiveResponse['status']): Promise<GetLivesBySellerResult> {
  const token    = await requireToken()
  const sellerId = extractSubFromJwt(token)
  if (!sellerId) return { ok: false, error: 'No se pudo obtener la identidad del vendedor' }

  const params = new URLSearchParams({ sellerId })
  if (status) params.set('status', status)

  let res: Response
  try {
    res = await fetchWithAuth(`${API}/api/lives?${params}`, { method: 'GET' }, token)
  } catch (err) {
    if (isNextInternalError(err)) throw err
    if (isSessionRetryError(err)) return sessionRetryResult()
    return { ok: false, error: 'No se pudo conectar con el servidor' }
  }

  if (!res.ok) {
    const error = await parseProblemDetail(res)
    return { ok: false, error }
  }

  const lives = await res.json()
  return { ok: true, lives: lives as LiveResponse[] }
}

// ─── getSellerLivesPage ───────────────────────────────────────────────────────

export type GetSellerLivesPageResult =
  | { ok: true;  page: LivePage }
  | { ok: false; error: string }
  | SessionRetryResult

/**
 * Any seller's lives, paged (`GET /api/lives?sellerId=&status=&page=&size=`,
 * PR E #53) — used by the buyer seller profile. Requires a session (401 when
 * anonymous; /buyer/* routes already require one). Server order is fixed:
 * SCHEDULED soonest first (undated last), ENDED most recent activity first.
 * Returned regardless of the seller's store state. `size` is capped at 100.
 */
export async function getSellerLivesPage(
  sellerId: string,
  status: LiveResponse['status'],
  page = 0,
  size = 20,
): Promise<GetSellerLivesPageResult> {
  const token = await requireToken()
  const params = new URLSearchParams({
    sellerId,
    status,
    page: String(Math.max(0, Math.floor(page))),
    size: String(Math.min(100, Math.max(1, Math.floor(size)))),
  })

  let res: Response
  try {
    res = await fetchWithAuth(`${API}/api/lives?${params}`, { method: 'GET', cache: 'no-store' }, token)
  } catch (err) {
    if (isNextInternalError(err)) throw err
    if (isSessionRetryError(err)) return sessionRetryResult()
    return { ok: false, error: 'No se pudo conectar con el servidor' }
  }

  if (!res.ok) {
    const error = await parseProblemDetail(res)
    return { ok: false, error }
  }

  let data: unknown
  try {
    data = await res.json()
  } catch {
    return { ok: false, error: 'Respuesta inválida del servidor' }
  }
  const parsed = parseLivePage(data)
  return parsed ? { ok: true, page: parsed } : { ok: false, error: 'Respuesta inválida del servidor' }
}


// ─── getLiveById ──────────────────────────────────────────────────────────────

export async function getLiveById(liveId: string): Promise<LiveResponse | null> {
  const token = await requireToken()

  let res: Response
  try {
    res = await fetchWithAuth(`${API}/api/lives/${liveId}`, { method: 'GET' }, token)
  } catch (err) {
    if (isNextInternalError(err)) throw err
    return null
  }

  if (!res.ok) return null

  const live = await res.json()
  return live as LiveResponse
}


// ─── startLive ────────────────────────────────────────────────────────────────

export type LiveBroadcastResponse = {
  live: LiveResponse
  streamToken: string | null
  ivsIngestEndpoint: string | null
  ivsStreamKeyValue: string | null
}

export type StartLiveResult =
  | { ok: true;  broadcast: LiveBroadcastResponse }
  | { ok: false; error: string }
  | SessionRetryResult

export async function startLive(liveId: string, rtcUid: string): Promise<StartLiveResult> {
  const token = await requireToken()

  let res: Response
  try {
    res = await fetchWithAuth(`${API}/api/lives/${liveId}/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rtcUid }),
    }, token)
  } catch (err) {
    if (isNextInternalError(err)) throw err
    if (isSessionRetryError(err)) return sessionRetryResult()
    return { ok: false, error: 'No se pudo conectar con el servidor' }
  }

  if (!res.ok) {
    const error = await parseProblemDetail(res)
    return { ok: false, error }
  }

  const broadcast = await res.json()
  return { ok: true, broadcast: broadcast as LiveBroadcastResponse }
}


// ─── getActiveLives / getUpcomingLives ─────────────────────────────────────────

export type PageResponse<T> = {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
  first: boolean
  last: boolean
}

export type LiveFeedCardResponse = {
  id: string
  sellerId: string
  title: string
  sellerName: string | null
  /** PR E (#53): null when the seller has no photo or its lookup failed.
   * Realtime feed events do not carry it — see preserveSellerAvatars. */
  sellerAvatarUrl?: string | null
  thumbnailUrl: string | null
  currentViewers: number
  startedAt: string
  categoryId: string | null
}

export type LiveUpcomingCardResponse = {
  id: string
  sellerId: string
  title: string
  sellerName: string | null
  /** PR E (#53): null when the seller has no photo or its lookup failed. */
  sellerAvatarUrl?: string | null
  thumbnailUrl: string | null
  scheduledAt: string
  categoryId: string | null
}

/** Feed query params; `categoryId` is only sent for a real category (not 'all'). */
function feedParams(page: number, size: number, categoryId?: string): URLSearchParams {
  const params = new URLSearchParams({ page: String(page), size: String(size) })
  if (categoryId && categoryId !== 'all') params.set('categoryId', categoryId)
  return params
}

export type GetActiveLivesResult =
  | { ok: true;  page: PageResponse<LiveFeedCardResponse> }
  | { ok: false; error: string }
  | SessionRetryResult

/** Buyer-facing feed of lives currently in progress. */
export async function getActiveLives(page = 0, size = 20, categoryId?: string): Promise<GetActiveLivesResult> {
  const token = await requireToken()
  const params = feedParams(page, size, categoryId)

  let res: Response
  try {
    res = await fetchWithAuth(`${API}/api/lives/active?${params}`, { method: 'GET' }, token)
  } catch (err) {
    if (isNextInternalError(err)) throw err
    if (isSessionRetryError(err)) return sessionRetryResult()
    return { ok: false, error: 'No se pudo conectar con el servidor' }
  }

  if (!res.ok) {
    const error = await parseProblemDetail(res)
    return { ok: false, error }
  }

  const page_ = await res.json()
  return { ok: true, page: page_ as PageResponse<LiveFeedCardResponse> }
}

export type GetUpcomingLivesResult =
  | { ok: true;  page: PageResponse<LiveUpcomingCardResponse> }
  | { ok: false; error: string }
  | SessionRetryResult

/** Buyer-facing feed of scheduled lives. `scheduledAt` is a raw instant — the
 * caller computes the countdown, the backend does not pre-compute one. */
export async function getUpcomingLives(page = 0, size = 20, categoryId?: string): Promise<GetUpcomingLivesResult> {
  const token = await requireToken()
  const params = feedParams(page, size, categoryId)

  let res: Response
  try {
    res = await fetchWithAuth(`${API}/api/lives/upcoming?${params}`, { method: 'GET' }, token)
  } catch (err) {
    if (isNextInternalError(err)) throw err
    if (isSessionRetryError(err)) return sessionRetryResult()
    return { ok: false, error: 'No se pudo conectar con el servidor' }
  }

  if (!res.ok) {
    const error = await parseProblemDetail(res)
    return { ok: false, error }
  }

  const page_ = await res.json()
  return { ok: true, page: page_ as PageResponse<LiveUpcomingCardResponse> }
}

// ─── getActiveLiveCounts ──────────────────────────────────────────────────────

export type ActiveLiveCounts = {
  /** All LIVE lives, including those without a category. */
  total: number
  /** LIVE lives per category UUID; categories with zero lives are omitted. */
  byCategory: Record<string, number>
}

export type GetActiveLiveCountsResult =
  | { ok: true;  counts: ActiveLiveCounts }
  | { ok: false; error: string }
  | SessionRetryResult

type CategoryCountResponse = { categoryId: string; count: number }

/** Live counts for the buyer category sheet. category-counts omits lives
 * without a category, so the grand total comes from the active feed's
 * totalElements (requested with size 1). */
export async function getActiveLiveCounts(): Promise<GetActiveLiveCountsResult> {
  const token = await requireToken()

  let countsRes: Response
  let feedResult: GetActiveLivesResult
  try {
    ;[countsRes, feedResult] = await Promise.all([
      fetchWithAuth(`${API}/api/lives/active/category-counts`, { method: 'GET' }, token),
      getActiveLives(0, 1),
    ])
  } catch (err) {
    if (isNextInternalError(err)) throw err
    if (isSessionRetryError(err)) return sessionRetryResult()
    return { ok: false, error: 'No se pudo conectar con el servidor' }
  }

  if (!countsRes.ok) {
    const error = await parseProblemDetail(countsRes)
    return { ok: false, error }
  }
  if (!feedResult.ok) return feedResult

  let data: unknown
  try {
    data = await countsRes.json()
  } catch {
    return { ok: false, error: 'Respuesta inválida del servidor' }
  }
  if (!Array.isArray(data)) return { ok: false, error: 'Respuesta inválida del servidor' }

  const byCategory: Record<string, number> = {}
  for (const entry of data as CategoryCountResponse[]) {
    if (entry && typeof entry.categoryId === 'string' && typeof entry.count === 'number') {
      byCategory[entry.categoryId] = entry.count
    }
  }

  return { ok: true, counts: { total: feedResult.page.totalElements, byCategory } }
}

// ─── Live reminders (subscribe / unsubscribe / subscribed) ───────────────────

export type LiveReminderResult =
  | { ok: true }
  | { ok: false; error: string }
  | SessionRetryResult

const MAX_SUBSCRIPTION_LOOKUPS = 50

/** BUYER-only. Uses getToken() (not requireToken()) so anonymous or non-buyer
 * sessions fail quietly instead of redirecting from a bell tap. */
async function sendLiveReminderRequest(liveId: string, method: 'POST' | 'DELETE'): Promise<LiveReminderResult> {
  const token = await getToken()
  if (!token) return { ok: false, error: 'Iniciá sesión para activar recordatorios' }

  let res: Response
  try {
    res = await fetchWithAuth(`${API}/api/lives/${encodeURIComponent(liveId)}/subscribe`, { method }, token)
  } catch (err) {
    if (isNextInternalError(err)) throw err
    if (isSessionRetryError(err)) return sessionRetryResult()
    return { ok: false, error: 'No se pudo conectar con el servidor' }
  }

  // Both endpoints are idempotent on the backend, so any non-2xx is a real
  // failure the optimistic UI must revert.
  if (res.ok) return { ok: true }
  return { ok: false, error: await parseProblemDetail(res) }
}

export async function subscribeToLive(liveId: string): Promise<LiveReminderResult> {
  return sendLiveReminderRequest(liveId, 'POST')
}

export async function unsubscribeFromLive(liveId: string): Promise<LiveReminderResult> {
  return sendLiveReminderRequest(liveId, 'DELETE')
}

export type GetLiveSubscriptionsResult =
  | { ok: true; subscriptions: Record<string, boolean> }
  | SessionRetryResult

/** Reminder state for a bounded batch of lives. Any failure (401/403 for
 * non-buyers, network, bad payload) resolves to `false` for that id; only a
 * transient session refresh failure is surfaced, as the retry signal. */
export async function getLiveSubscriptions(liveIds: string[]): Promise<GetLiveSubscriptionsResult> {
  const ids = Array.from(new Set(liveIds)).slice(0, MAX_SUBSCRIPTION_LOOKUPS)
  const subscriptions: Record<string, boolean> = {}
  const token = await getToken()
  if (!token || ids.length === 0) return { ok: true, subscriptions }

  let sessionRetry = false
  await Promise.all(
    ids.map(async (liveId) => {
      try {
        const res = await fetchWithAuth(`${API}/api/lives/${encodeURIComponent(liveId)}/subscribed`, { method: 'GET' }, token)
        if (!res.ok) return
        const data = (await res.json()) as { subscribed?: unknown }
        subscriptions[liveId] = data.subscribed === true
      } catch (err) {
        if (isNextInternalError(err)) throw err
        if (isSessionRetryError(err)) sessionRetry = true
      }
    }),
  )
  return sessionRetry ? sessionRetryResult() : { ok: true, subscriptions }
}

// ─── sendLiveHeartbeat ────────────────────────────────────────────────────────

export type SendLiveHeartbeatResult =
  | { ok: true;  viewerCount: number }
  | { ok: false; error: string }

/** The only public (unauthenticated) live endpoint — registers `viewerId` as
 * watching so the backend counts it in the live's viewer total. */
export async function sendLiveHeartbeat(liveId: string, viewerId: string): Promise<SendLiveHeartbeatResult> {
  let res: Response
  try {
    res = await fetch(`${API}/api/lives/${liveId}/heartbeat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ viewerId }),
    })
  } catch (err) {
    if (isNextInternalError(err)) throw err
    return { ok: false, error: 'No se pudo conectar con el servidor' }
  }

  if (!res.ok) {
    const error = await parseProblemDetail(res)
    return { ok: false, error }
  }

  const { viewerCount } = (await res.json()) as { viewerCount: number }
  return { ok: true, viewerCount }
}

// ─── buyLiveProduct / getActiveLiveOrder (BUYER) ──────────────────────────────

export type LiveOrderItem = {
  id: string
  productId: string | null
  productName: string
  unitPrice: number
  currency: string
  quantity: number
  subtotal: number
  status: string
  imageUrl: string | null
}

export type SalesChannel = 'LIVE' | 'STORE'

/** Backend `OrderResponse` — shared by `/api/orders/*` and the live
 * `/buy`/`/exit` endpoints (there is no separate live order shape). */
export type OrderResponse = {
  id: string
  storeId: string | null
  sellerId: string
  salesChannel: SalesChannel
  liveSessionId: string | null
  status: 'OPEN' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'
  currency: string
  /** Effective buyer service fee: 0 for LIVE, CANCELLED or nothing left to pay. */
  serviceFee: number
  /** Non-expired, non-shipping items. */
  productsSubtotal: number
  /** Non-expired SHIPPING items. */
  shippingTotal: number
  /** What the buyer pays: productsSubtotal + shippingTotal + serviceFee. */
  total: number
  items: LiveOrderItem[]
}

/** The live bag's order is the plain `OrderResponse`. */
export type LiveOrderResponse = OrderResponse

export type BuyLiveProductResult =
  | { ok: true;  order: LiveOrderResponse }
  | { ok: false; error: string }
  | SessionRetryResult

/** BUYER-only. Live products are LIVE_EXCLUSIVE for the regular cart, so a
 * purchase during a live goes through `POST /api/lives/{liveId}/buy`: the
 * backend reserves live stock and appends the item to the buyer's OPEN order
 * for this live (finalized later via `/exit`). Takes the LiveProduct id, not
 * the catalog product id — hot products have no catalog id at all. */
export async function buyLiveProduct(liveId: string, liveProductId: string, quantity = 1): Promise<BuyLiveProductResult> {
  const token = await getToken()
  if (!token) return { ok: false, error: 'Inicia sesión para comprar' }

  let res: Response
  try {
    res = await fetchWithAuth(`${API}/api/lives/${encodeURIComponent(liveId)}/buy`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ liveProductId, quantity }),
    }, token)
  } catch (err) {
    if (isNextInternalError(err)) throw err
    if (isSessionRetryError(err)) return sessionRetryResult()
    return { ok: false, error: 'No se pudo conectar con el servidor' }
  }

  if (!res.ok) {
    const error = await parseProblemDetail(res)
    return { ok: false, error }
  }

  const order = await res.json()
  return { ok: true, order: order as LiveOrderResponse }
}

/** BUYER-only. The buyer's OPEN order for this live, or null when there is
 * none (backend answers 204) or the request fails. */
export async function getActiveLiveOrder(liveId: string): Promise<LiveOrderResponse | null> {
  const token = await getToken()
  if (!token) return null

  const params = new URLSearchParams({ liveSessionId: liveId })
  try {
    const res = await fetchWithAuth(`${API}/api/orders/active?${params}`, { method: 'GET' }, token)
    if (!res.ok || res.status === 204) return null
    return (await res.json()) as LiveOrderResponse
  } catch (err) {
    if (isNextInternalError(err)) throw err
    return null
  }
}
