import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ShoppingCart, Heart, Star, ChevronRight, Package, Minus, Plus, Shield, Truck } from 'lucide-react'
import { getProduct, getProductReviews, addReview } from '../lib/api'
import { useCartStore, useAuthStore, useWishlistStore } from '../store'
import { ProductDetailSkeleton } from '../components/ui/Skeleton'
import toast from 'react-hot-toast'

export default function ProductDetail() {
  const { id } = useParams()
  const [qty, setQty] = useState(1)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const addItem = useCartStore(s => s.addItem)
  const { user } = useAuthStore()
  const { toggle, has } = useWishlistStore()
  const qc = useQueryClient()

  const { data: productData, isLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: () => getProduct(id),
  })

  const { data: reviewsData } = useQuery({
    queryKey: ['reviews', id],
    queryFn: () => getProductReviews(id),
  })

  const reviewMutation = useMutation({
    mutationFn: () => addReview({ productId: id, userId: user.id, rating: reviewRating, comment: reviewComment }),
    onSuccess: () => {
      toast.success('Review submitted!')
      setReviewComment('')
      qc.invalidateQueries(['reviews', id])
    },
    onError: () => toast.error('Failed to submit review'),
  })

  if (isLoading) return <div className="max-w-7xl mx-auto px-4 py-10"><ProductDetailSkeleton /></div>

  const product = productData?.data
  if (!product) return (
    <div className="text-center py-20">
      <p className="text-gray-500">Product not found</p>
      <Link to="/shop" className="btn-primary mt-4">Back to Shop</Link>
    </div>
  )

  const inWishlist = has(product.id)
  const avgRating = reviewsData?.data?.length
    ? (reviewsData.data.reduce((s, r) => s + r.rating, 0) / reviewsData.data.length).toFixed(1)
    : null

  const handleAddToCart = () => {
    for (let i = 0; i < qty; i++) addItem(product)
    toast.success(`${product.name} added to cart`)
  }

  const specs = product.specifications
    ? (typeof product.specifications === 'string' ? JSON.parse(product.specifications) : product.specifications)
    : null

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-8">
        <Link to="/" className="hover:text-sky-500">Home</Link>
        <ChevronRight size={14} />
        <Link to="/shop" className="hover:text-sky-500">Shop</Link>
        <ChevronRight size={14} />
        {product.categories && (
          <>
            <Link to={`/category/${product.categories.id}`} className="hover:text-sky-500">{product.categories.name}</Link>
            <ChevronRight size={14} />
          </>
        )}
        <span className="text-gray-900 dark:text-white truncate max-w-[200px]">{product.name}</span>
      </nav>

      {/* Main product */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
        {/* Image */}
        <div className="aspect-square rounded-2xl overflow-hidden bg-gray-50 dark:bg-gray-800 flex items-center justify-center">
          {product.image_url ? (
            <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            <Package size={100} className="text-gray-300 dark:text-gray-600" />
          )}
        </div>

        {/* Info */}
        <div className="space-y-6">
          {product.categories && (
            <Link to={`/category/${product.categories.id}`} className="text-sky-500 text-sm font-medium hover:underline">
              {product.categories.name}
            </Link>
          )}
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{product.name}</h1>

          {/* Rating */}
          {avgRating && (
            <div className="flex items-center gap-2">
              <div className="flex">
                {[1,2,3,4,5].map(s => (
                  <Star key={s} size={18} className={s <= Math.round(avgRating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
                ))}
              </div>
              <span className="text-sm text-gray-500">({reviewsData?.data?.length} reviews)</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-bold text-gray-900 dark:text-white">${Number(product.price).toFixed(2)}</span>
            {product.compare_price && (
              <span className="text-xl text-gray-400 line-through">${Number(product.compare_price).toFixed(2)}</span>
            )}
            {product.compare_price && (
              <span className="badge badge-danger">
                Save {Math.round((1 - product.price / product.compare_price) * 100)}%
              </span>
            )}
          </div>

          {/* SKU */}
          {product.sku && <p className="text-sm text-gray-500">SKU: <span className="font-mono">{product.sku}</span></p>}

          {/* Description */}
          {product.short_description && (
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{product.short_description}</p>
          )}

          {/* Stock */}
          <div>
            {product.stock_quantity > 0 ? (
              <span className="badge badge-success">✓ In Stock ({product.stock_quantity} available)</span>
            ) : (
              <span className="badge badge-danger">Out of Stock</span>
            )}
          </div>

          {/* Qty + Add to cart */}
          {product.stock_quantity > 0 && (
            <div className="flex items-center gap-4">
              <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-xl overflow-hidden">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <Minus size={16} />
                </button>
                <span className="px-4 py-3 text-gray-900 dark:text-white font-semibold min-w-[3rem] text-center">{qty}</span>
                <button onClick={() => setQty(Math.min(product.stock_quantity, qty + 1))} className="px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <Plus size={16} />
                </button>
              </div>
              <button onClick={handleAddToCart} className="btn-primary flex-1 py-3 text-base">
                <ShoppingCart size={20} /> Add to Cart
              </button>
              <button
                onClick={() => { toggle(product.id); toast.success(inWishlist ? 'Removed from wishlist' : 'Added to wishlist') }}
                className={`p-3 rounded-xl border-2 transition-colors ${inWishlist ? 'border-red-300 bg-red-50 text-red-500 dark:bg-red-900/20' : 'border-gray-200 dark:border-gray-700 text-gray-400 hover:border-red-300 hover:text-red-500'}`}
              >
                <Heart size={20} fill={inWishlist ? 'currentColor' : 'none'} />
              </button>
            </div>
          )}

          {/* Trust badges */}
          <div className="flex gap-6 pt-4 border-t border-gray-100 dark:border-gray-800">
            {[
              { icon: Shield, text: 'Certified Product' },
              { icon: Truck, text: 'Fast Delivery' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <Icon size={16} className="text-sky-500" /> {text}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Description & Specs tabs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
        <div className="lg:col-span-2 card p-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Product Description</h2>
          <div className="prose dark:prose-invert max-w-none text-gray-600 dark:text-gray-400 leading-relaxed">
            {product.description || product.short_description || 'No description available.'}
          </div>
        </div>
        {specs && (
          <div className="card p-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Specifications</h2>
            <dl className="space-y-3">
              {Object.entries(specs).map(([key, val]) => (
                <div key={key} className="flex flex-col">
                  <dt className="text-xs text-gray-400 uppercase tracking-wider">{key}</dt>
                  <dd className="text-sm font-medium text-gray-900 dark:text-white">{String(val)}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>

      {/* Reviews */}
      <div className="card p-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
          Customer Reviews ({reviewsData?.data?.length || 0})
        </h2>

        {/* Add review */}
        {user ? (
          <div className="mb-8 p-5 bg-gray-50 dark:bg-gray-800 rounded-xl">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Write a Review</h3>
            <div className="flex gap-1 mb-4">
              {[1,2,3,4,5].map(s => (
                <button key={s} onClick={() => setReviewRating(s)}>
                  <Star size={24} className={s <= reviewRating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
                </button>
              ))}
            </div>
            <textarea
              value={reviewComment}
              onChange={e => setReviewComment(e.target.value)}
              placeholder="Share your experience with this product..."
              rows={3}
              className="input mb-3"
            />
            <button
              onClick={() => reviewMutation.mutate()}
              disabled={!reviewComment.trim() || reviewMutation.isPending}
              className="btn-primary"
            >
              {reviewMutation.isPending ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        ) : (
          <div className="mb-6 p-4 bg-sky-50 dark:bg-sky-900/20 rounded-xl text-sm text-sky-700 dark:text-sky-400">
            <Link to="/login" className="font-semibold hover:underline">Sign in</Link> to write a review
          </div>
        )}

        {/* Reviews list */}
        <div className="space-y-5">
          {reviewsData?.data?.length === 0 && (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">No reviews yet. Be the first!</p>
          )}
          {reviewsData?.data?.map(review => (
            <div key={review.id} className="flex gap-4 pb-5 border-b border-gray-100 dark:border-gray-800 last:border-0">
              <div className="w-10 h-10 rounded-full bg-sky-100 dark:bg-sky-900 text-sky-600 dark:text-sky-300 flex items-center justify-center font-bold shrink-0">
                {(review.profiles?.full_name || 'A')?.[0].toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-gray-900 dark:text-white text-sm">{review.profiles?.full_name || 'Anonymous'}</span>
                  <div className="flex">
                    {[1,2,3,4,5].map(s => (
                      <Star key={s} size={12} className={s <= review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
                    ))}
                  </div>
                  <span className="text-xs text-gray-400">{new Date(review.created_at).toLocaleDateString()}</span>
                </div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">{review.comment}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
