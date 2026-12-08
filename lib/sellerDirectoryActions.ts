'use server'

import { API, parseProblem, requireToken, isNextInternalError, fetchWithAuth } from './fetchWithAuth'
import { isSessionRetryError, sessionRetryResult, type SessionRetryResult } from './auth/sessionRetry'
import {
  SELLER_DIRECTORY_PAGE_SIZE,
  buildSellerDirectoryQuery,
  sellerDirectoryErrorMessage,
  type SellerDirectoryPage,
} from './sellerDirectory'

export type GetSellerDirectoryResult =
  | { ok: true; page: SellerDirectoryPage }
  | { ok: false; error: string }
  | SessionRetryResult

/** BUYER. `GET /api/sellers`: paginated seller directory in server order.
 * A blank `q` lists every seller; `q` is trimmed and capped at 100 chars. */
export async function getSellerDirectory(
  q = '',
  page = 0,
  size = SELLER_DIRECTORY_PAGE_SIZE,
): Promise<GetSellerDirectoryResult> {
  const token = await requireToken()
  const query = buildSellerDirectoryQuery({ q, page, size })

  let res: Response
  try {
    res = await fetchWithAuth(`${API}/api/sellers?${query}`, { method: 'GET', cache: 'no-store' }, token)
  } catch (err) {
    if (isNextInternalError(err)) throw err
    if (isSessionRetryError(err)) return sessionRetryResult()
    return { ok: false, error: 'No se pudo conectar con el servidor' }
  }

  if (!res.ok) {
    const { message } = await parseProblem(res)
    return { ok: false, error: sellerDirectoryErrorMessage(res.status, message) }
  }

  try {
    const body = (await res.json()) as SellerDirectoryPage
    if (!Array.isArray(body?.content)) return { ok: false, error: 'Ocurrió un error inesperado' }
    return { ok: true, page: body }
  } catch {
    return { ok: false, error: 'Ocurrió un error inesperado' }
  }
}
