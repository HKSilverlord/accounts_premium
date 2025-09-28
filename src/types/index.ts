export interface Product {
  id: string
  name: string
  description: string
  price: number
  originalPrice?: number
  images: string[]
  category: string
  tags: string[]
  inStock: boolean
  featured: boolean
  clickCount: number
}

export interface ClickData {
  productId: string
  timestamp: Date | string
  platform: 'zalo' | 'messenger'
}
