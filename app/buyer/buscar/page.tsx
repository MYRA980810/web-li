import { StoresExplorerScreen } from './_components/StoresExplorerScreen'
import { getSellerDirectory } from '@/lib/sellerDirectoryActions'
import { hasMoreSellerPages } from '@/lib/sellerDirectory'

export default async function BuyerStoresPage() {
  const result = await getSellerDirectory()

  if (!result.ok) console.error('BuyerStoresPage: getSellerDirectory failed —', result.error)

  return (
    <StoresExplorerScreen
      initialSellers={result.ok ? result.page.content : []}
      initialTotal={result.ok ? result.page.totalElements : 0}
      initialHasMore={result.ok ? hasMoreSellerPages(result.page) : false}
      initialError={result.ok ? null : result.error}
    />
  )
}
