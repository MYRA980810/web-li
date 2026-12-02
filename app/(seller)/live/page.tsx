import { getMyStore } from '@/lib/storeActions'
import { getSellerFollowerCount } from '@/lib/sellerFollowActions'
import { getSessionPayload } from '@/lib/session'
import { getLivesBySeller } from '@/lib/liveActions'
import { LiveHubScreen } from './_components/LiveHubScreen'

export default async function LiveHubPage() {
  // Followers belong to the seller account (JWT sub), with or without a store.
  const [store, session] = await Promise.all([getMyStore(), getSessionPayload()])

  const [scheduledResult, endedResult, followerResult] = await Promise.all([
    getLivesBySeller('SCHEDULED'),
    getLivesBySeller('ENDED'),
    session ? getSellerFollowerCount(session.sub) : Promise.resolve<{ ok: false; error: string }>({ ok: false, error: 'no-session' }),
  ])

  const scheduledLives = scheduledResult.ok ? scheduledResult.lives : []
  const endedLives     = endedResult.ok ? endedResult.lives : []
  const followerCount   = followerResult.ok ? followerResult.count : 0

  return (
    <LiveHubScreen
      store={store}
      scheduledLives={scheduledLives}
      endedLives={endedLives}
      followerCount={followerCount}
    />
  )
}
