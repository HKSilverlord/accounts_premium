"use client"

import type { ChangeEvent } from 'react'

interface ProductPaginationProps {
  page: number
  pageSize: number
  total: number
  pageSizes?: number[]
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
}

export default function ProductPagination({
  page,
  pageSize,
  total,
  pageSizes = [12, 24, 48],
  onPageChange,
  onPageSizeChange,
}: ProductPaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const currentPage = Math.min(page, totalPages)
  const from = total === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const to = total === 0 ? 0 : Math.min(total, currentPage * pageSize)

  function handlePageSizeChange(event: ChangeEvent<HTMLSelectElement>) {
    onPageSizeChange(Number(event.target.value))
  }

  function goToPrevious() {
    if (currentPage > 1) {
      onPageChange(currentPage - 1)
    }
  }

  function goToNext() {
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1)
    }
  }

  return (
    <div className="mt-6 flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="text-sm text-gray-600">
        {total > 0
          ? `Showing ${from}–${to} of ${total} products`
          : 'No products to display.'}
      </div>
      <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
        <label className="flex items-center gap-2 text-sm text-gray-600">
          Show
          <select
            value={pageSize}
            onChange={handlePageSizeChange}
            className="rounded-md border px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {pageSizes.map(size => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
          per page
        </label>
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={goToPrevious}
            disabled={currentPage <= 1}
            className="rounded-md border px-3 py-1 text-sm text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-sm text-gray-600">Page {currentPage} / {totalPages}</span>
          <button
            type="button"
            onClick={goToNext}
            disabled={currentPage >= totalPages}
            className="rounded-md border px-3 py-1 text-sm text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  )
}
