"use client"
import { useMemo, useState } from 'react'
import type { Product } from '@/types'
import ProductCard from './ProductCard'
import PlatformModal from '@/components/ui/PlatformModal'
import { MESSENGER_LINK, ZALO_LINK } from '@/lib/constants'

interface ProductGridProps {
  products: Product[]
}

export default function ProductGrid({ products }: ProductGridProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const [selected, setSelected] = useState<Product | null>(null)
  const [clicks, setClicks] = useState<Record<string, number>>({})

  const list = useMemo(() => products.map(p => ({ ...p, clickCount: clicks[p.id] ?? p.clickCount })), [products, clicks])

  function onBuyClick(product: Product) {
    setSelected(product)
    setModalOpen(true)
  }

  async function onPlatformSelect(platform: 'zalo' | 'messenger') {
    if (!selected) return
    try {
      // Fire-and-forget click tracking
      fetch('/api/track-click', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: selected.id, platform, timestamp: new Date().toISOString() }),
      }).catch(() => {})
    } finally {
      setClicks(prev => ({ ...prev, [selected.id]: (prev[selected.id] ?? selected.clickCount ?? 0) + 1 }))
      const link = platform === 'zalo' ? ZALO_LINK : MESSENGER_LINK
      if (link) window.open(link, '_blank')
      setModalOpen(false)
      setSelected(null)
    }
  }

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {list.map(p => (
          <ProductCard key={p.id} product={p} onBuyClick={onBuyClick} />
        ))}
      </div>
      <PlatformModal isOpen={modalOpen} onClose={() => setModalOpen(false)} product={selected} onPlatformSelect={onPlatformSelect} />
    </>
  )
}
