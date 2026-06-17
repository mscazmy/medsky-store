import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Search } from 'lucide-react'
import { getProducts } from '../lib/api'
import ProductCard from '../components/shop/ProductCard'
import { ProductCardSkeleton } from '../components/ui/Skeleton'

export default function SearchPage() {
  const [searchParams] = useSearchParams()
  const q = searchParams.get('q') || ''

  const { data, isLoading } = useQuery({
    queryKey: ['search', q],
    queryFn: () => getProducts({ search: q, limit: 40 }),
    enabled: !!q,
  })

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Search size={24} className="text-sky-500" />
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            {q ? `Results for "${q}"` : 'Search Products'}
          </h1>
        </div>
        {data && <p className="text-gray-500 dark:text-gray-400">{data.data?.length || 0} products found</p>}
      </div>

      {!q ? (
        <div className="text-center py-20">
          <Search size={64} className="text-gray-200 dark:text-gray-700 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">Enter a search term to find products</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {isLoading
            ? Array(8).fill(0).map((_, i) => <ProductCardSkeleton key={i} />)
            : data?.data?.length === 0
              ? (
                <div className="col-span-full text-center py-20">
                  <p className="text-4xl mb-4">😕</p>
                  <p className="text-gray-500 dark:text-gray-400 text-lg">No products found for "{q}"</p>
                </div>
              )
              : data?.data?.map(product => <ProductCard key={product.id} product={product} />)
          }
        </div>
      )}
    </div>
  )
}
