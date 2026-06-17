import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { SlidersHorizontal, X } from 'lucide-react'
import { getProducts, getCategories } from '../lib/api'
import ProductCard from '../components/shop/ProductCard'
import { ProductCardSkeleton } from '../components/ui/Skeleton'

const SORT_OPTIONS = [
  { value: '', label: 'Default' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest First' },
]

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)

  const categoryId = searchParams.get('category') || ''
  const sort = searchParams.get('sort') || ''
  const page = parseInt(searchParams.get('page') || '1')
  const LIMIT = 12

  const { data: categoriesData } = useQuery({ queryKey: ['categories'], queryFn: getCategories })

  const { data, isLoading } = useQuery({
    queryKey: ['products', { categoryId, sort, page }],
    queryFn: () => getProducts({ categoryId: categoryId || undefined, sort, limit: LIMIT, offset: (page - 1) * LIMIT }),
  })

  const setParam = (key, value) => {
    const p = new URLSearchParams(searchParams)
    if (value) p.set(key, value); else p.delete(key)
    if (key !== 'page') p.delete('page')
    setSearchParams(p)
  }

  const clearFilters = () => setSearchParams({})

  const hasFilters = categoryId || sort

  const FilterPanel = () => (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Categories</h3>
        <div className="space-y-2">
          <button
            onClick={() => setParam('category', '')}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
              !categoryId ? 'bg-sky-50 dark:bg-sky-900/20 text-sky-600 dark:text-sky-400 font-medium' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
          >
            All Categories
          </button>
          {categoriesData?.data?.map(cat => (
            <button
              key={cat.id}
              onClick={() => setParam('category', cat.id)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                categoryId === String(cat.id) ? 'bg-sky-50 dark:bg-sky-900/20 text-sky-600 dark:text-sky-400 font-medium' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  )

  const totalPages = data ? Math.ceil((data.count || data.data?.length || 0) / LIMIT) : 1

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Medical Equipment</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            {data?.data?.length || 0} products found
          </p>
        </div>
        <div className="flex items-center gap-3">
          {hasFilters && (
            <button onClick={clearFilters} className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-600">
              <X size={14} /> Clear filters
            </button>
          )}
          <select
            value={sort}
            onChange={e => setParam('sort', e.target.value)}
            className="input w-auto text-sm"
          >
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="btn-outline text-sm py-2 px-4 lg:hidden"
          >
            <SlidersHorizontal size={16} /> Filters
          </button>
        </div>
      </div>

      <div className="flex gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-56 shrink-0">
          <div className="card p-5 sticky top-24">
            <h2 className="font-bold text-gray-900 dark:text-white mb-4">Filters</h2>
            <FilterPanel />
          </div>
        </aside>

        {/* Mobile filter drawer */}
        {filtersOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div className="absolute inset-0 bg-black/50" onClick={() => setFiltersOpen(false)} />
            <div className="absolute right-0 top-0 h-full w-72 bg-white dark:bg-gray-900 p-6 overflow-y-auto">
              <div className="flex justify-between mb-4">
                <h2 className="font-bold text-gray-900 dark:text-white">Filters</h2>
                <button onClick={() => setFiltersOpen(false)}><X size={20} /></button>
              </div>
              <FilterPanel />
            </div>
          </div>
        )}

        {/* Products grid */}
        <div className="flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {isLoading
              ? Array(12).fill(0).map((_, i) => <ProductCardSkeleton key={i} />)
              : data?.data?.length === 0
                ? (
                  <div className="col-span-full text-center py-20">
                    <p className="text-4xl mb-4">🔍</p>
                    <p className="text-gray-500 dark:text-gray-400 text-lg">No products found</p>
                    <button onClick={clearFilters} className="btn-primary mt-4">Clear Filters</button>
                  </div>
                )
                : data?.data?.map(product => <ProductCard key={product.id} product={product} />)
            }
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-10">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  onClick={() => setParam('page', p)}
                  className={`w-10 h-10 rounded-lg text-sm font-medium transition-colors ${
                    p === page ? 'bg-sky-400 text-white' : 'bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 hover:bg-sky-50 dark:hover:bg-sky-900/20 border border-gray-200 dark:border-gray-700'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
