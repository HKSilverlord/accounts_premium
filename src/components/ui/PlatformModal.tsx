"use client"
import { X } from 'lucide-react'
import type { Product } from '@/types'

interface PlatformModalProps {
  isOpen: boolean
  onClose: () => void
  product: Product | null
  onPlatformSelect: (platform: 'zalo' | 'messenger') => void
}

export default function PlatformModal({ isOpen, onClose, product, onPlatformSelect }: PlatformModalProps) {
  if (!isOpen || !product) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-gray-700" aria-label="Đóng">
          <X size={24} />
        </button>
        <h2 className="text-xl font-bold mb-2">Chọn kênh liên hệ</h2>
        <p className="text-gray-600 mb-6">Bạn muốn mua "{product.name}" qua kênh nào?</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={() => onPlatformSelect('zalo')}
            className="px-4 py-2 rounded-md bg-sky-500 text-white hover:bg-sky-600"
          >
            Zalo
          </button>
          <button
            onClick={() => onPlatformSelect('messenger')}
            className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700"
          >
            Messenger
          </button>
        </div>
      </div>
    </div>
  )
}
