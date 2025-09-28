"use client"
import type { Product } from '@/types'
import PlatformModal from '@/components/ui/PlatformModal'
import { useState } from 'react'
import { MESSENGER_LINK, ZALO_LINK } from '@/lib/constants'

export default function BuyNow({ product }: { product: Product }) {
  const [open, setOpen] = useState(false)

  async function onPlatformSelect(platform: 'zalo' | 'messenger') {
    try {
      fetch('/api/track-click', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: product.id, platform, timestamp: new Date().toISOString() }),
      }).catch(() => {})
    } finally {
      const link = platform === 'zalo' ? ZALO_LINK : MESSENGER_LINK
      if (link) window.open(link, '_blank')
      setOpen(false)
    }
  }

  return (
    <div>
      <button onClick={() => setOpen(true)} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Mua Ngay</button>
      <PlatformModal isOpen={open} onClose={() => setOpen(false)} product={product} onPlatformSelect={onPlatformSelect} />
    </div>
  )
}

