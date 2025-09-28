"use client"
import { useEffect, useMemo, useRef, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import type { Product } from '@/types'
import ProductControls from './ProductControls'
import ProductGrid from './ProductGrid'
import ProductFilter from './ProductFilter'
import ProductPagination from './ProductPagination'

type SortKey = 'relevance' | 'price-asc' | 'price-desc'

const PAGE_SIZES = [12, 24, 48]
const DEFAULT_PAGE_SIZE = PAGE_SIZES[0]
const SORT_OPTIONS: SortKey[] = ['relevance', 'price-asc', 'price-desc']

function parseSort(value: string | null): SortKey {
  if (!value) return 'relevance'
  return SORT_OPTIONS.includes(value as SortKey) ? (value as SortKey) : 'relevance'
}

function parsePage(value: string | null): number {
  const num = Number(value)
  return Number.isFinite(num) && num > 0 ? Math.floor(num) : 1
}

function parsePageSize(value: string | null): number {
  const size = Number(value)
  return PAGE_SIZES.includes(size) ? size : DEFAULT_PAGE_SIZE
}

function decodeCategories(value: string | null): string[] {
  if (!value) return []
  return value
    .split(',')
    .map(part => part.trim())
    .filter(Boolean)
}

function categoriesEqual(a: string[], b: string[]) {
  if (a.length !== b.length) return false
  return a.every((item, index) => item === b[index])
}

export default function BrowseProducts({ products }: { products: Product[] }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<SortKey>('relevance')
  const [selectedCats, setSelectedCats] = useState<string[]>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)

  const lastSyncedSearch = useRef<string | null>(null)

  useEffect(() => {
    const currentSearch = searchParams.toString()
    if (lastSyncedSearch.current !== null && currentSearch === lastSyncedSearch.current) return

    const incomingQuery = searchParams.get('q') ?? ''
    if (incomingQuery !== query) setQuery(incomingQuery)

    const incomingSort = parseSort(searchParams.get('sort'))
    if (incomingSort !== sort) setSort(incomingSort)

    const incomingCategories = decodeCategories(searchParams.get('categories'))
    if (!categoriesEqual(incomingCategories, selectedCats)) {
      setSelectedCats(incomingCategories)
    }

    const incomingPageSize = parsePageSize(searchParams.get('pageSize'))
    if (incomingPageSize !== pageSize) setPageSize(incomingPageSize)

    const incomingPage = parsePage(searchParams.get('page'))
    if (incomingPage !== page) setPage(incomingPage)

    lastSyncedSearch.current = currentSearch
  }, [searchParams, query, sort, selectedCats, page, pageSize])

  const categories = useMemo(() => {
    return Array.from(new Set(products.map(p => (p.category || '').trim()).filter(Boolean))).slice(0, 24)
  }, [products])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    let list = products
    if (q) {
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q)
      )
    }
    if (selectedCats.length) {
      const set = new Set(selectedCats.map(s => s.toLowerCase()))
      list = list.filter(p => set.has((p.category || '').toLowerCase()))
    }
    if (sort === 'price-asc') list = [...list].sort((a, b) => (a.price || 0) - (b.price || 0))
    if (sort === 'price-desc') list = [...list].sort((a, b) => (b.price || 0) - (a.price || 0))
    return list
  }, [products, query, sort, selectedCats])

  const totalProducts = filtered.length
  const totalPages = Math.max(1, Math.ceil(totalProducts / pageSize))

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages)
    }
  }, [page, totalPages])

  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize
    return filtered.slice(start, start + pageSize)
  }, [filtered, page, pageSize])

  useEffect(() => {
    const params = new URLSearchParams()
    if (query.trim()) params.set('q', query.trim())
    if (sort !== 'relevance') params.set('sort', sort)
    if (selectedCats.length) params.set('categories', selectedCats.join(','))
    if (page > 1) params.set('page', String(page))
    if (pageSize !== DEFAULT_PAGE_SIZE) params.set('pageSize', String(pageSize))

    const nextSearch = params.toString()
    if (lastSyncedSearch.current !== null && nextSearch === lastSyncedSearch.current) return

    lastSyncedSearch.current = nextSearch
    const url = nextSearch ? `${pathname}?${nextSearch}` : pathname
    router.replace(url, { scroll: false })
  }, [query, sort, selectedCats, page, pageSize, pathname, router])

  function handleQueryChange(value: string) {
    setQuery(value)
    setPage(1)
  }

  function handleSortChange(value: SortKey) {
    setSort(value)
    setPage(1)
  }

  function handleToggleCategory(category: string) {
    setSelectedCats(prev => {
      const next = prev.includes(category)
        ? prev.filter(x => x !== category)
        : [...prev, category]
      return next
    })
    setPage(1)
  }

  function handleClearCategories() {
    setSelectedCats([])
    setPage(1)
  }

  function handlePageChange(nextPage: number) {
    setPage(nextPage)
  }

  function handlePageSizeChange(nextSize: number) {
    setPageSize(nextSize)
    setPage(1)
  }

  const hasResults = totalProducts > 0

  return (
    <div className="space-y-4">
      <ProductControls query={query} onQueryChange={handleQueryChange} sort={sort} onSortChange={handleSortChange} />
      <ProductFilter
        categories={categories}
        selected={selectedCats}
        onToggle={handleToggleCategory}
        onClear={handleClearCategories}
      />
      {hasResults ? (
        <>
          <ProductGrid products={paginated} />
          <ProductPagination
            page={page}
            pageSize={pageSize}
            total={totalProducts}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
            pageSizes={PAGE_SIZES}
          />
        </>
      ) : (
        <div className="rounded-md border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-600">
          No products match your filters right now. Try adjusting the filters or search query.
        </div>
      )}
    </div>
  )
}
