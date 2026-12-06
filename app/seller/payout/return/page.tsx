import { redirect } from 'next/navigation'
import { getPayoutStatus, type GetPayoutStatusResult } from '@/lib/profileActions'

const RETRY_DELAYS_MS = [500, 1000, 2000]

function isConnected(result: GetPayoutStatusResult): boolean {
  return result.ok && !!result.status?.payoutsEnabled && !!result.status?.detailsSubmitted
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export default async function PayoutReturnPage() {
  for (const delay of RETRY_DELAYS_MS) {
    if (isConnected(await getPayoutStatus())) {
      redirect('/perfil/completar?step=direccion')
    }
    await sleep(delay)
  }

  if (isConnected(await getPayoutStatus())) {
    redirect('/perfil/completar?step=direccion')
  }

  redirect('/perfil/completar?step=pago&retry=1')
}
