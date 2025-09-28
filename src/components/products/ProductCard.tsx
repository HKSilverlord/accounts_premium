import Image from 'next/image'
import Link from 'next/link'
import type { Product } from '@/types'
import { formatPrice } from '@/lib/utils'

interface ProductCardProps {
  product: Product
  onBuyClick: (product: Product) => void
}

export default function ProductCard({ product, onBuyClick }: ProductCardProps) {
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null

  return (
    <div className="group relative bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow border">
      <div className="w-full overflow-hidden rounded-t-lg bg-gray-100 aspect-square">
        <Link href={`/p/${product.id}`}>
          <Image
            src={product.images[0] || '/placeholder.svg'}
            alt={product.name}
            width={600}
            height={600}
            className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform"
          />
        </Link>
        {discount !== null && (
          <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded text-xs">
            -{discount}%
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="text-base font-medium text-gray-900 line-clamp-1">
          <Link href={`/p/${product.id}`}>{product.name}</Link>
        </h3>
        <p className="mt-1 text-sm text-gray-500 line-clamp-2">{product.description}</p>
        <div className="mt-3 flex items-end justify-between">
          <div>
            <p className="text-lg font-bold text-gray-900">{formatPrice(product.price)}</p>
            {product.originalPrice && (
              <p className="text-xs text-gray-500 line-through">{formatPrice(product.originalPrice)}</p>
            )}
          </div>
          <button
            onClick={() => onBuyClick(product)}
            className="px-3 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700"
          >
            Mua Ngay
          </button>
        </div>
      </div>
    </div>
  )
}
