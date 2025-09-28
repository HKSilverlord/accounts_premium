"use client"
import React from 'react'

type SortKey = 'relevance' | 'price-asc' | 'price-desc'

interface ProductControlsProps {
  query: string
  onQueryChange: (v: string) => void
  sort: SortKey
  onSortChange: (v: SortKey) => void
}

export default function ProductControls({ query, onQueryChange, sort, onSortChange }: ProductControlsProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
      <input
        value={query}
        onChange={e => onQueryChange(e.target.value)}
        placeholder="Tìm sản phẩm..."
        className="w-full sm:w-1/2 rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <div className="flex items-center gap-2 text-sm">
        <label htmlFor="sort" className="text-gray-600">Sắp xếp:</label>
        <select
          id="sort"
          value={sort}
          onChange={e => onSortChange(e.target.value as SortKey)}
          className="rounded-md border px-2 py-2 text-sm"
        >
          <option value="relevance">Mặc định</option>
          <option value="price-asc">Giá tăng dần</option>
          <option value="price-desc">Giá giảm dần</option>
        </select>
      </div>
    </div>
  )
}

