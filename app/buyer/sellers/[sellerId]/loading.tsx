// Skeleton of the seller profile while its endpoints load (hero, stats, actions, reviews).
export default function SellerProfileLoading() {
  return (
    <main className="mx-auto max-w-xl pb-28" aria-busy="true" aria-label="Cargando perfil del vendedor">
      <div className="h-[58svh] min-h-[380px] max-h-[640px] w-full animate-pulse bg-white/[0.04]" />
      <div className="flex flex-col gap-4 px-5 pt-4">
        <div className="h-[74px] animate-pulse rounded-2xl border border-(--line) bg-white/[0.03]" />
        <div className="h-12 animate-pulse rounded-2xl bg-white/[0.05]" />
        <div className="mt-3 flex flex-col gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-white/[0.03]" />
          ))}
        </div>
      </div>
    </main>
  )
}
