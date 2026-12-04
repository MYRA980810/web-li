import Image from 'next/image'
import { sellerInitials } from '../_lib/livesView'

export type StoreAvatarProps = {
  sellerName: string | null
  /** Seller photo from the feed card; null/undefined falls back to the initials. */
  avatarUrl?: string | null
  size?: 'sm' | 'md'
  stacked?: boolean
}

const SIZE_CLASS: Record<NonNullable<StoreAvatarProps['size']>, string> = {
  sm: 'w-6 h-6',
  md: 'w-7 h-7',
}

const SIZE_PX: Record<NonNullable<StoreAvatarProps['size']>, string> = {
  sm: '24px',
  md: '28px',
}

/** Seller photo, or a gradient square with the seller initials when there is none. */
export function StoreAvatar({ sellerName, avatarUrl, size = 'sm', stacked = false }: StoreAvatarProps) {
  return (
    <span
      className={`buyer-lives-store-avatar relative overflow-hidden ${SIZE_CLASS[size]}${stacked ? ' stacked' : ''}`}
      aria-hidden="true"
    >
      {avatarUrl ? (
        <Image src={avatarUrl} alt="" fill sizes={SIZE_PX[size]} className="object-cover" />
      ) : (
        sellerInitials(sellerName)
      )}
    </span>
  )
}
