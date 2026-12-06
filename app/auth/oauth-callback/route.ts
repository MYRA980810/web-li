import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { type NextRequest } from 'next/server'
import { setSessionCookie, setRefreshTokenCookie } from '@/lib/session'
import { extractRefreshTokenFromSetCookie } from '@/lib/auth/refreshCore'
import { LOGIN_NEXT_COOKIE, postLoginPath } from '@/lib/auth/loginRedirect'

const API = process.env.API_URL ?? 'http://localhost:8080'

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code')
  if (!code) redirect('/login')

  let accessToken: string
  let refreshToken: string | null = null
  try {
    const res = await fetch(`${API}/api/auth/oauth2/exchange`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ code }),
    })
    if (!res.ok) redirect('/login?error=oauth_failed')
    const data = await res.json()
    accessToken = data.accessToken
    refreshToken = extractRefreshTokenFromSetCookie(res.headers)
  } catch {
    redirect('/login?error=oauth_failed')
  }

  await setSessionCookie(accessToken)
  if (refreshToken) await setRefreshTokenCookie(refreshToken)

  // Destination remembered by the login screen before the OAuth round trip; re-validated here.
  const rawNext = request.cookies.get(LOGIN_NEXT_COOKIE)?.value
  if (rawNext !== undefined) (await cookies()).delete(LOGIN_NEXT_COOKIE)
  redirect(postLoginPath(rawNext ? safeDecode(rawNext) : null))
}

function safeDecode(value: string): string | null {
  try {
    return decodeURIComponent(value)
  } catch {
    return null
  }
}
