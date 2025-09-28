import Image from 'next/image'
import data from '@/data/products.json'
import type { Product } from '@/types'
import BuyNow from './ui/BuyNow'
import { formatPrice } from '@/lib/utils'

export function generateStaticParams() {
  return data.products.map(p => ({ id: p.id }))
}

export default function ProductPage({ params }: { params: { id: string } }) {
  const product = (data.products as Product[]).find(p => p.id === params.id)
  if (!product) return <div className="container py-10">Không tìm thấy sản phẩm.</div>
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-white rounded-lg border p-2">
        <Image
          src={product.images[0] || '/placeholder.svg'}
          alt={product.name}
          width={1000}
          height={1000}
          className="w-full h-auto rounded"
        />
      </div>
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold">{product.name}</h1>
        <div>
          <p className="text-2xl font-bold">{formatPrice(product.price)}</p>
          {product.originalPrice && (
            <p className="text-sm text-gray-500 line-through">{formatPrice(product.originalPrice)}</p>
          )}
        </div>
        <p className="text-gray-700 whitespace-pre-line">{product.description || '—'}</p>
        <BuyNow product={product} />
      </div>
    </div>
  )
}

