import { Link } from 'react-router-dom'
import { ShoppingCart, Heart, Star, Package } from 'lucide-react'
import { useCartStore, useWishlistStore } from '../../store'
import toast from 'react-hot-toast'

export default function ProductCard({ product }) {
  const addItem = useCartStore(s => s.addItem)
  const { toggle, has } = useWishlistStore()
  const inWishlist = has(product.id)

  const handleAddToCart = (e) => {
    e.preventDefault()
    if (product.stock_quantity <= 0) return
    addItem(product)
    toast.success(`${product.name} added to cart`)
  }

  const handleWishlist = (e) => {
    e.preventDefault()
    toggle(product.id)
    toast.success(inWishlist ? 'Removed from wishlist' : 'Added to wishlist')
  }

  const discount = product.compare_price
    ? Math.round((1 - product.price / product.compare_price) * 100)
    : null

  return (
    <Link to={`/product/${product.id}`} className="group card hover:shadow-lg transition-all duration-300 hover:-translate-y-1 flex flex-col">
      <div className="relative overflow-hidden bg-gray-50 dark:bg-gray-800 aspect-square">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package size={64} className="text-gray-300 dark:text-gray-600" />
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1">
          {product.featured && (
            <span className="badge badge-info">Featured</span>
          )}
          {discount && (
            <span className="badge bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">
              -{discount}%
            </span>
          )}
          {product.stock_quantity <= 0 && (
            <span className="badge badge-danger">Out of Stock</span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          onClick={handleWishlist}
          className={`absolute top-3 right-3 p-2 rounded-full shadow-md transition-all duration-200 
            ${inWishlist 
              ? 'bg-red-50 text-red-500 dark:bg-red-900/30' 
              : 'bg-white/90 dark:bg-gray-800/90 text-gray-400 hover:text-red-500'}`}
        >
          <Heart size={16} fill={inWishlist ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <p className="text-xs text-sky-600 dark:text-sky-400 font-medium mb-1">
          {product.categories?.name || 'Medical Equipment'}
        </p>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-1 line-clamp-2 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
          {product.name}
        </h3>
        {product.short_description && (
          <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-3 flex-1">
            {product.short_description}
          </p>
        )}

        <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-100 dark:border-gray-800">
          <div>
            <span className="text-lg font-bold text-gray-900 dark:text-white">
              ${Number(product.price).toFixed(2)}
            </span>
            {product.compare_price && (
              <span className="text-sm text-gray-400 line-through ml-2">
                ${Number(product.compare_price).toFixed(2)}
              </span>
            )}
          </div>
          <button
            onClick={handleAddToCart}
            disabled={product.stock_quantity <= 0}
            className="btn-primary text-sm py-2 px-3 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ShoppingCart size={14} />
            Add
          </button>
        </div>
      </div>
    </Link>
  )
}
