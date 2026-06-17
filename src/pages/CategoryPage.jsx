import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ChevronRight } from 'lucide-react'
import { getCategory, getProducts } from '../lib/api'
import ProductCard from '../components/shop/ProductCard'
import { ProductCardSkeleton } from '../components/ui/Skeleton'

export default function CategoryPage() {
  const { id } = useParams()

  const { data: catData } = useQuery({ queryKey: ['category', id], queryFn: () => getCategory(id) })
  const { data, isLoading } = useQuery({
    queryKey: ['products', { categoryId: id }],
    queryFn: () => getProducts({ categoryId: id, limit: 50 }),
  })

  const category = catData?.data

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <nav className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-8">
        <Link to="/" className="hover:text-sky-500">Home</Link>
        <ChevronRight size={14} />
        <Link to="/shop" className="hover:text-sky-500">Shop</Link>
        <ChevronRight size={14} />
        <span className="text-gray-900 dark:text-white">{category?.name || 'Category'}</span>
      </nav>

      <div className="mb-10">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{category?.name}</h1>
        {category?.description && <p className="text-gray-500 dark:text-gray-400">{category.description}</p>}
        <p className="text-sm text-gray-400 mt-2">{data?.data?.length || 0} products</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {isLoading
          ? Array(8).fill(0).map((_, i) => <ProductCardSkeleton key={i} />)
          : data?.data?.length === 0
            ? (
              <div className="col-span-full text-center py-20">
                <p className="text-4xl mb-4">📦</p>
                <p className="text-gray-500 dark:text-gray-400">No products in this category yet</p>
                <Link to="/shop" className="btn-primary mt-4">Browse All Products</Link>
              </div>
            )
            : data?.data?.map(product => <ProductCard key={product.id} product={product} />)
        }
      </div>
    </div>
  )
}
