import { getMyProducts, getMyCategories } from '@/lib/productActions'
import { getCategories } from '@/lib/categoryActions'
import { LIVE_CATEGORIES_REVALIDATE_SECONDS, resolveLiveCategory, selectFeatured } from '@/lib/liveCategories'
import { GoLiveSetupScreen } from './_components/GoLiveSetupScreen'

export default async function GoLiveSetupPage() {
  const [products, categories, rawLiveCategories] = await Promise.all([
    getMyProducts(),
    getMyCategories(),
    getCategories({ revalidate: LIVE_CATEGORIES_REVALIDATE_SECONDS }),
  ])

  const liveCategories = selectFeatured(rawLiveCategories).map(resolveLiveCategory)

  return (
    <GoLiveSetupScreen
      products={products}
      categories={categories}
      liveCategories={liveCategories}
    />
  )
}
