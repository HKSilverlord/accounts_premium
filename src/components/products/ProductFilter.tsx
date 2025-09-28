"use client"
import React from 'react'

interface ProductFilterProps {
  categories: string[]
  selected: string[]
  onToggle: (category: string) => void
  onClear: () => void
}

export default function ProductFilter({ categories, selected, onToggle, onClear }: ProductFilterProps) {
  if (!categories.length) return null
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-gray-600">Danh mục:</span>
      {categories.map((c) => (
        <button
          key={c}
          className={`px-3 py-1.5 rounded-full text-sm border ${selected.includes(c) ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
          onClick={() => onToggle(c)}
        >
          {c}
        </button>
      ))}
      {selected.length > 0 && (
        <button className="ml-2 text-sm text-gray-600 underline" onClick={onClear}>Xóa lọc</button>
      )}
    </div>
  )
}

