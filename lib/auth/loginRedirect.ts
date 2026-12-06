// Pure /login helpers (isomorphic, unit-testable): where to go after signing in
// and which notice explains why the user landed on /login.
import { safeReturnPath } from './sessionDecision'

/** `reason` the session refresh flow attaches to /login (see sessionRetryLoginPath). */
export const SESSION_RETRY_REASON = 'session-retry'

export const SESSION_RETRY_LOGIN_NOTICE = 'No pudimos reconectar con el servidor. Iniciá sesión de nuevo para continuar.'

/**
 * Short-lived cookie that carries `next` across the Google OAuth round trip.
 * Not a secret; the OAuth callback validates it with postLoginPath before use.
 */
export const LOGIN_NEXT_COOKIE = 'login_next'
export const LOGIN_NEXT_COOKIE_MAX_AGE_S = 600

type SearchParamValue = string | string[] | null | undefined

/** Post-login destination: a safe same-origin `next`, else `/` (role-based landing). */
export function postLoginPath(next: SearchParamValue): string {
  return (typeof next === 'string' ? safeReturnPath(next) : null) ?? '/'
}

/** Notice shown on /login for a known `reason`, or null. */
export function loginNoticeFor(reason: SearchParamValue): string | null {
  return reason === SESSION_RETRY_REASON ? SESSION_RETRY_LOGIN_NOTICE : null
}
