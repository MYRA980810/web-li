import { beforeEach, describe, expect, it, vi } from 'vitest'
import { SESSION_RETRY_MESSAGE, SessionRetryError } from './auth/sessionRetry'

// Every server action built on fetchWithAuth must turn a transient refresh
// failure (SessionRetryError) into the typed retry result instead of a generic
// error, a thrown rejection or a silent fallback.

vi.mock('next/headers', () => ({
  cookies: async () => ({ get: () => undefined, set: () => {}, delete: () => {} }),
  headers: async () => new Headers(),
}))
vi.mock('next/navigation', () => ({
  redirect: (url: string) => { throw new Error(`NEXT_REDIRECT ${url}`) },
}))
vi.mock('next/cache', () => ({ revalidatePath: () => {} }))

const fetchWithAuthMock = vi.fn()
vi.mock('./fetchWithAuth', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./fetchWithAuth')>()
  return {
    ...actual,
    requireToken: async () => 'at',
    getToken: async () => 'at',
    fetchWithAuth: (...args: unknown[]) => fetchWithAuthMock(...args),
  }
})

const retry = { ok: false, reason: 'retry', error: SESSION_RETRY_MESSAGE }

beforeEach(() => {
  fetchWithAuthMock.mockReset()
  fetchWithAuthMock.mockRejectedValue(new SessionRetryError())
})

describe('profile actions', () => {
  it('getPayoutStatus resolves to the retry result instead of rejecting', async () => {
    const { getPayoutStatus } = await import('./profileActions')
    await expect(getPayoutStatus()).resolves.toEqual(retry)
  })

  it('getPayoutStatus wraps a successful status', async () => {
    const status = { chargesEnabled: true, payoutsEnabled: true, detailsSubmitted: true, connected: true }
    fetchWithAuthMock.mockResolvedValue(new Response(JSON.stringify(status), { status: 200 }))
    const { getPayoutStatus } = await import('./profileActions')
    await expect(getPayoutStatus()).resolves.toEqual({ ok: true, status })
  })

  it('getPayoutStatus maps a non-2xx response to an unknown status', async () => {
    fetchWithAuthMock.mockResolvedValue(new Response('', { status: 404 }))
    const { getPayoutStatus } = await import('./profileActions')
    await expect(getPayoutStatus()).resolves.toEqual({ ok: true, status: null })
  })

  it('getPayoutStatus maps a network failure to a plain error', async () => {
    fetchWithAuthMock.mockRejectedValue(new TypeError('fetch failed'))
    const { getPayoutStatus } = await import('./profileActions')
    await expect(getPayoutStatus()).resolves.toMatchObject({ ok: false, error: expect.any(String) })
    await expect(getPayoutStatus()).resolves.not.toHaveProperty('reason')
  })

  it('createPayoutOnboardingLink returns the retry result', async () => {
    const { createPayoutOnboardingLink } = await import('./profileActions')
    await expect(createPayoutOnboardingLink()).resolves.toEqual(retry)
  })

  it('updateAlias returns the retry result', async () => {
    const { updateAlias } = await import('./profileActions')
    await expect(updateAlias('my-alias')).resolves.toEqual(retry)
  })
})

describe('seller follow actions', () => {
  it('followSeller returns the retry result', async () => {
    const { followSeller } = await import('./sellerFollowActions')
    await expect(followSeller('seller-1')).resolves.toEqual(retry)
  })
})

describe('order actions', () => {
  it('getBuyerOrders returns the retry result', async () => {
    const { getBuyerOrders } = await import('./orderActions')
    await expect(getBuyerOrders({})).resolves.toEqual(retry)
  })
})

describe('store actions', () => {
  it('reopenStore returns the retry result', async () => {
    const { reopenStore } = await import('./storeActions')
    await expect(reopenStore()).resolves.toEqual(retry)
  })
})

describe('product actions', () => {
  it('pauseProduct returns the retry result', async () => {
    const { pauseProduct } = await import('./productActions')
    await expect(pauseProduct('product-1')).resolves.toEqual(retry)
  })
})

describe('live actions', () => {
  it('endLive returns the retry result', async () => {
    const { endLive } = await import('./liveActions')
    await expect(endLive('live-1')).resolves.toEqual(retry)
  })
})
