'use server'

import {
  addSellerAddressSchema, type AddSellerAddressInput,
  updateSellerAddressSchema, type UpdateSellerAddressInput,
  verifyCurrentPasswordSchema,
  verifyChangePasswordOtpSchema,
  changePasswordSchema, type ChangePasswordInput,
} from './schemas'
import { API, parseProblemDetail, requireToken, isNextInternalError, fetchWithAuth } from './fetchWithAuth'
import { isSessionRetryError, sessionRetryResult, type SessionRetryResult } from './auth/sessionRetry'
import { getRefreshToken } from './session'
import type { VerificationChannel } from './actions'
import type { SellerAddressView } from './types'

export type UserProfile = {
  id: string
  email: string | null
  phone: string | null
  role: 'SELLER' | 'BUYER'
  firstName: string
  lastName: string
  alias: string | null
  avatarUrl: string | null
  profileComplete: boolean
}

export async function getCurrentUserProfile(): Promise<UserProfile | null> {
  const token = await requireToken()
  const res = await fetchWithAuth(`${API}/api/auth/me`, { headers: {} }, token)
  if (!res.ok) return null
  return res.json() as Promise<UserProfile>
}

export type UploadAvatarResult =
  | { ok: true; url: string }
  | { ok: false; error: string }
  | SessionRetryResult

export async function uploadProfileAvatar(formData: FormData): Promise<UploadAvatarResult> {
  const token = await requireToken()

  const file = formData.get('file') as File | null
  if (!file) return { ok: false, error: 'No se seleccionó ningún archivo' }

  const outbound = new FormData()
  outbound.append('file', file)
  outbound.append('context', 'profile-avatar')

  let res: Response
  try {
    res = await fetchWithAuth(`${API}/api/media/images`, {
      method: 'POST',
      body: outbound,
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

  const data = await res.json()
  return { ok: true, url: data.url as string }
}

export type UpdateAvatarResult =
  | { ok: true; avatarUrl: string }
  | { ok: false; error: string }
  | SessionRetryResult

export async function updateAvatar(avatarUrl: string): Promise<UpdateAvatarResult> {
  const token = await requireToken()

  let res: Response
  try {
    res = await fetchWithAuth(`${API}/api/auth/me/avatar`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ avatarUrl }),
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

  const data = await res.json()
  return { ok: true, avatarUrl: data.avatarUrl as string }
}

export type UpdateAliasResult =
  | { ok: true; alias: string }
  | { ok: false; error: string }
  | SessionRetryResult

export async function updateAlias(alias: string): Promise<UpdateAliasResult> {
  const token = await requireToken()

  let res: Response
  try {
    res = await fetchWithAuth(`${API}/api/auth/me/alias`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ alias }),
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

  const data = await res.json()
  return { ok: true, alias: data.alias as string }
}

export type PayoutStatus = {
  chargesEnabled: boolean
  payoutsEnabled: boolean
  detailsSubmitted: boolean
  connected: boolean
}

/** `status` is null when the backend has no readable status (non-2xx). */
export type GetPayoutStatusResult =
  | { ok: true; status: PayoutStatus | null }
  | { ok: false; error: string }
  | SessionRetryResult

export async function getPayoutStatus(): Promise<GetPayoutStatusResult> {
  const token = await requireToken()

  let res: Response
  try {
    res = await fetchWithAuth(`${API}/api/seller/payout-account/status`, { headers: {} }, token)
  } catch (err) {
    if (isNextInternalError(err)) throw err
    if (isSessionRetryError(err)) return sessionRetryResult()
    return { ok: false, error: 'No se pudo conectar con el servidor' }
  }

  if (!res.ok) return { ok: true, status: null }
  return { ok: true, status: (await res.json()) as PayoutStatus }
}

export type CreatePayoutOnboardingLinkResult =
  | { ok: true; url: string }
  | { ok: false; error: string }
  | SessionRetryResult

export async function createPayoutOnboardingLink(): Promise<CreatePayoutOnboardingLinkResult> {
  const token = await requireToken()

  let res: Response
  try {
    res = await fetchWithAuth(`${API}/api/seller/payout-account/onboarding-link`, {
      method: 'POST',
      headers: {},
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

  const data = await res.json()
  return { ok: true, url: data.url as string }
}

export type CreateEmbeddedOnboardingSessionResult =
  | { ok: true; clientSecret: string }
  | { ok: false; error: string }
  | SessionRetryResult

export async function createEmbeddedOnboardingSession(): Promise<CreateEmbeddedOnboardingSessionResult> {
  const token = await requireToken()

  let res: Response
  try {
    res = await fetchWithAuth(`${API}/api/seller/payout-account/embedded-onboarding-session`, {
      method: 'POST',
      headers: {},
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

  const data = await res.json()
  return { ok: true, clientSecret: data.clientSecret as string }
}

export type BalanceAmount = {
  amount: number
  currency: string
}

export type SellerPayoutAccountDetails = {
  connected: boolean
  chargesEnabled: boolean
  payoutsEnabled: boolean
  detailsSubmitted: boolean
  businessName: string | null
  businessUrl: string | null
  email: string | null
  currentlyDue: string[]
  pastDue: string[]
  disabledReason: string | null
  bankName: string | null
  bankLast4: string | null
  bankAccountStatus: string | null
  balanceAvailable: BalanceAmount[]
  balancePending: BalanceAmount[]
}

export async function getSellerPayoutAccountDetails(): Promise<SellerPayoutAccountDetails | null> {
  const token = await requireToken()
  const res = await fetchWithAuth(`${API}/api/seller/payout-account/details`, { headers: {} }, token)
  if (!res.ok) return null
  return res.json() as Promise<SellerPayoutAccountDetails>
}

export type PayoutItem = {
  id: string
  amount: number
  currency: string
  status: string
  method: string
  arrivalDate: string
}

export type PayoutPage = {
  items: PayoutItem[]
  nextCursor: string | null
  hasMore: boolean
}

export async function listSellerPayouts(cursor?: string, limit = 10): Promise<PayoutPage> {
  const token = await requireToken()

  const params = new URLSearchParams({ limit: String(limit) })
  if (cursor) params.set('cursor', cursor)

  const res = await fetchWithAuth(`${API}/api/seller/payout-account/payouts?${params}`, { headers: {} }, token)
  if (!res.ok) return { items: [], nextCursor: null, hasMore: false }
  return res.json() as Promise<PayoutPage>
}

export type VerifyCurrentPasswordResult =
  | { ok: true; pendingToken: string; channel: VerificationChannel }
  | { ok: false; error: string }
  | SessionRetryResult

// Step 1 of the authenticated change-password flow: confirms the account's
// current password and triggers an OTP to the user's registered contact.
export async function verifyCurrentPassword(currentPassword: string): Promise<VerifyCurrentPasswordResult> {
  const parsed = verifyCurrentPasswordSchema.safeParse({ currentPassword })
  if (!parsed.success) {
    const first = Object.values(parsed.error.flatten().fieldErrors).flat()[0]
    return { ok: false, error: first ?? 'Ingresá tu contraseña actual' }
  }

  const token = await requireToken()

  let res: Response
  try {
    res = await fetchWithAuth(`${API}/api/auth/me/password/verify-current`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword: parsed.data.currentPassword }),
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

  const data = await res.json()
  return { ok: true, pendingToken: data.pendingToken, channel: data.channel }
}

export type VerifyChangePasswordOtpResult =
  | { ok: true; changePasswordToken: string }
  | { ok: false; error: string }
  | SessionRetryResult

// Step 2: verifies the OTP sent by verifyCurrentPassword and issues a
// short-lived token authorizing the actual password change.
export async function verifyChangePasswordOtp(pendingToken: string, code: string): Promise<VerifyChangePasswordOtpResult> {
  const parsed = verifyChangePasswordOtpSchema.safeParse({ pendingToken, code })
  if (!parsed.success) {
    const first = Object.values(parsed.error.flatten().fieldErrors).flat()[0]
    return { ok: false, error: first ?? 'Código inválido' }
  }

  const token = await requireToken()

  let res: Response
  try {
    res = await fetchWithAuth(`${API}/api/auth/me/password/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pendingToken: parsed.data.pendingToken, code: parsed.data.code }),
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

  const data = await res.json()
  return { ok: true, changePasswordToken: data.changePasswordToken }
}

export type ChangePasswordResult =
  | { ok: true }
  | { ok: false; error: string }
  | SessionRetryResult

// Step 3: applies the new password. The backend revokes every other active
// session's refresh token, so the current refresh_token cookie is forwarded
// to let it keep this session alive.
export async function changePassword(payload: ChangePasswordInput): Promise<ChangePasswordResult> {
  const parsed = changePasswordSchema.safeParse(payload)
  if (!parsed.success) {
    const flat  = parsed.error.flatten()
    const first = Object.values(flat.fieldErrors).flat()[0] ?? flat.formErrors[0]
    return { ok: false, error: first ?? 'Revisá los campos' }
  }

  const token = await requireToken()
  const refreshToken = await getRefreshToken()

  let res: Response
  try {
    res = await fetchWithAuth(`${API}/api/auth/me/password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(refreshToken ? { Cookie: `refresh_token=${refreshToken}` } : {}),
      },
      body: JSON.stringify({
        changePasswordToken: parsed.data.changePasswordToken,
        newPassword:         parsed.data.newPassword,
        confirmPassword:     parsed.data.confirmPassword,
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

  return { ok: true }
}

export async function getSellerAddresses(): Promise<SellerAddressView[]> {
  const token = await requireToken()
  try {
    const res = await fetchWithAuth(`${API}/api/seller/addresses`, { headers: {} }, token)
    if (!res.ok) return []
    return res.json() as Promise<SellerAddressView[]>
  } catch (err) {
    if (isNextInternalError(err)) throw err
    return []
  }
}

export type AddSellerAddressResult =
  | { ok: true }
  | { ok: false; error: string }
  | SessionRetryResult

export async function addSellerAddress(payload: AddSellerAddressInput): Promise<AddSellerAddressResult> {
  const parsed = addSellerAddressSchema.safeParse(payload)
  if (!parsed.success) {
    const first = Object.values(parsed.error.flatten().fieldErrors).flat()[0]
    return { ok: false, error: first ?? 'Datos inválidos' }
  }

  const token = await requireToken()

  let res: Response
  try {
    res = await fetchWithAuth(`${API}/api/seller/addresses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed.data),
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

  return { ok: true }
}

export async function updateSellerAddress(addressId: string, payload: UpdateSellerAddressInput): Promise<AddSellerAddressResult> {
  const parsed = updateSellerAddressSchema.safeParse(payload)
  if (!parsed.success) {
    const first = Object.values(parsed.error.flatten().fieldErrors).flat()[0]
    return { ok: false, error: first ?? 'Datos inválidos' }
  }

  const token = await requireToken()

  let res: Response
  try {
    res = await fetchWithAuth(`${API}/api/seller/addresses/${addressId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed.data),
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

  return { ok: true }
}
