import { describe, expect, it, vi } from 'vitest'
import { sessionRetryResult } from '@/lib/auth/sessionRetry'
import type { GetPayoutStatusResult } from '@/lib/profileActions'
import { STATUS_CHECK_ERROR, loadPayoutStatus } from './loadPayoutStatus'

const noDelay = { random: () => 0 }

describe('loadPayoutStatus', () => {
  it('passes a successful status through', async () => {
    const ok: GetPayoutStatusResult = { ok: true, status: null }
    await expect(loadPayoutStatus(async () => ok, noDelay)).resolves.toEqual(ok)
  })

  it('resolves to an error when the action rejects instead of hanging the caller', async () => {
    const fetchStatus = vi.fn(async (): Promise<GetPayoutStatusResult> => { throw new Error('network') })
    await expect(loadPayoutStatus(fetchStatus, noDelay)).resolves.toEqual({ ok: false, error: STATUS_CHECK_ERROR })
  })

  it('retries the session retry signal and returns the recovered status', async () => {
    vi.useFakeTimers()
    try {
      const status = { chargesEnabled: true, payoutsEnabled: true, detailsSubmitted: true, connected: true }
      const fetchStatus = vi.fn<() => Promise<GetPayoutStatusResult>>()
        .mockResolvedValueOnce(sessionRetryResult())
        .mockResolvedValueOnce({ ok: true, status })
      const pending = loadPayoutStatus(fetchStatus, noDelay)
      await vi.runAllTimersAsync()
      await expect(pending).resolves.toEqual({ ok: true, status })
      expect(fetchStatus).toHaveBeenCalledTimes(2)
    } finally {
      vi.useRealTimers()
    }
  })

  it('surfaces the retry result once the session cannot be recovered', async () => {
    vi.useFakeTimers()
    try {
      const onSessionLost = vi.fn()
      const fetchStatus = vi.fn(async (): Promise<GetPayoutStatusResult> => sessionRetryResult())
      const pending = loadPayoutStatus(fetchStatus, { ...noDelay, onSessionLost })
      await vi.runAllTimersAsync()
      await expect(pending).resolves.toEqual(sessionRetryResult())
      expect(onSessionLost).toHaveBeenCalledOnce()
    } finally {
      vi.useRealTimers()
    }
  })
})
