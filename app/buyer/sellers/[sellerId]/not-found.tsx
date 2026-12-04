import Link from 'next/link'
import { Ambient } from '@/components/Ambient'

// Rendered for GET /api/sellers/{id}/profile 404 (unknown, deactivated or
// non-seller id) and 400 (id is not a UUID): the backend does not tell them apart.
export default function SellerProfileNotFound() {
  return (
    <>
      <Ambient />
      <main className="stage screen-enter mx-auto flex min-h-svh max-w-xl flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="font-display font-extrabold text-[22px] text-(--ink-0)">
          Este vendedor no existe o ya no está disponible
        </h1>
        <Link href="/buyer/lives" className="buyer-follow-btn min-h-12 w-full max-w-xs">
          Explorar lives
        </Link>
      </main>
    </>
  )
}
