import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getAllReviews, deleteReview } from '../../lib/api'
import { Star, Trash2 } from 'lucide-react'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

export default function AdminReviews() {
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({ queryKey: ['all-reviews'], queryFn: getAllReviews })

  const deleteMutation = useMutation({
    mutationFn: deleteReview,
    onSuccess: () => { toast.success('Review deleted'); qc.invalidateQueries(['all-reviews']) },
    onError: () => toast.error('Failed to delete review'),
  })

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
        <Star size={24} className="text-sky-500" /> Review Moderation
      </h1>

      {isLoading ? <LoadingSpinner /> : (
        <div className="space-y-4">
          {!data?.data?.length && (
            <div className="text-center py-16 text-gray-400 card">No reviews yet</div>
          )}
          {data?.data?.map(review => (
            <div key={review.id} className="card p-5 flex gap-4 items-start">
              <div className="w-10 h-10 rounded-full bg-sky-100 dark:bg-sky-900 text-sky-600 dark:text-sky-300 flex items-center justify-center font-bold shrink-0">
                {(review.profiles?.full_name || 'A')?.[0]?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center flex-wrap gap-x-3 gap-y-1 mb-1">
                  <span className="font-semibold text-gray-900 dark:text-white text-sm">{review.profiles?.full_name || 'Anonymous'}</span>
                  <div className="flex gap-0.5">
                    {[1,2,3,4,5].map(s => (
                      <Star key={s} size={12} className={s <= review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
                    ))}
                  </div>
                  <span className="text-xs text-gray-400">{new Date(review.created_at).toLocaleDateString()}</span>
                </div>
                <p className="text-xs text-sky-500 dark:text-sky-400 mb-1">
                  Product: {review.products?.name}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">{review.comment}</p>
              </div>
              <button
                onClick={() => { if (confirm('Delete this review?')) deleteMutation.mutate(review.id) }}
                className="p-2 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg shrink-0"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
