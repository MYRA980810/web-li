import { withSessionRetry, type WithSessionRetryOptions } from '@/lib/auth/withSessionRetry'
import type { GetPayoutStatusResult } from '@/lib/profileActions'

export const STATUS_CHECK_ERROR = 'No se pudo verificar el estado de pagos'

/**
 * Loads the payout status, retrying the session retry signal. Never rejects,
 * so the caller always leaves its loading state.
 */
export async function loadPayoutStatus(
  fetchStatus: () => Promise<GetPayoutStatusResult>,
  options?: WithSessionRetryOptions,
): Promise<GetPayoutStatusResult> {
  try {
    return await withSessionRetry(fetchStatus, options)
  } catch {
    return { ok: false, error: STATUS_CHECK_ERROR }
  }
}
