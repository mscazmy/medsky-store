import { Link } from 'react-router-dom'
import { Heart, ShoppingCart, Trash2 } from 'lucide-react'
import { useWishlistStore, useCartStore } from '../store'
import { useQuery } from '@tanstack/react-query'
import { getProducts } from '../lib/api'
import toast from 'react-hot-toast'

export default function WishlistPage() {
  const { items: wishlistIds, toggle } = useWishlistStore()
  const addItem = useCartStore(s => s.addItem)

  const { data } = useQuery({
    queryKey: ['products', 'all-for-wishlist'],
    queryFn: () => getProducts({ limit: 200 }),
    enabled: wishlistIds.length > 0,
  })

  const products = data?.data?.filter(p => wishlistIds.includes(p.id)) || []

  if (wishlistIds.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <Heart size={64} className="text-gray-200 dark:text-gray-700 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Your wishlist is empty</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-8">Save products you love for later.</p>
        <Link to="/shop" className="btn-primary px-8 py-3">Browse Products</Link>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
        My Wishlist <span className="text-gray-400 font-normal text-xl">({wishlistIds.length})</span>
      </h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {products.map(product => (
          <div key={product.id} className="card group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
            <Link to={`/product/${product.id}`} className="block aspect-square overflow-hidden bg-gray-50 dark:bg-gray-800">
              {product.image_url
                ? <img src={product.image_url} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                : <div className="w-full h-full flex items-center justify-center text-gray-300 dark:text-gray-600 text-5xl">📦</div>
              }
            </Link>
            <div className="p-4">
              <Link to={`/product/${product.id}`} className="font-semibold text-gray-900 dark:text-white hover:text-sky-600 line-clamp-2">{product.name}</Link>
              <p className="text-sky-600 dark:text-sky-400 font-bold mt-2">${Number(product.price).toFixed(2)}</p>
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => { addItem(product); toast.success('Added to cart') }}
                  className="btn-primary flex-1 text-sm py-2"
                >
                  <ShoppingCart size={14} /> Add to Cart
                </button>
                <button
                  onClick={() => toggle(product.id)}
                  className="p-2 border border-gray-200 dark:border-gray-700 rounded-lg text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
