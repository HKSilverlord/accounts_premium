import productsData from '@/data/products.json'
import BrowseProducts from '@/components/products/BrowseProducts'

export default function Page() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Sản phẩm nổi bật</h1>
      <BrowseProducts products={productsData.products} />
    </div>
  )
}
