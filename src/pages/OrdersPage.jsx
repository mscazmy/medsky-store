import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Package, ChevronRight } from 'lucide-react'
import { useAuthStore } from '../store'
import { getOrders } from '../lib/api'
import { supabase } from '../lib/supabase'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const STATUS_COLORS = {
  pending: 'badge-warning',
  processing: 'badge-info',
  shipped: 'badge-info',
  delivered: 'badge-success',
  cancelled: 'badge-danger',
}

export default function OrdersPage() {
  const { user } = useAuthStore()

  const { data: customerData } = useQuery({
    queryKey: ['customer', user?.id],
    queryFn: () => supabase.from('customers').select('id').eq('id', user.id).single(),
    enabled: !!user,
  })

  const { data, isLoading } = useQuery({
    queryKey: ['orders', user?.id],
    queryFn: () => getOrders(user.id),
    enabled: !!user,
  })

  if (isLoading) return <LoadingSpinner />

  const orders = data?.data || []

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 flex items-center gap-3">
        <Package size={28} className="text-sky-500" /> My Orders
      </h1>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <Package size={64} className="text-gray-200 dark:text-gray-700 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400 text-lg mb-4">No orders yet</p>
          <Link to="/shop" className="btn-primary px-8 py-3">Start Shopping</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order.id} className="card p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">Order #{order.id.slice(0, 8).toUpperCase()}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{new Date(order.created_at).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`badge ${STATUS_COLORS[order.status] || 'badge-info'}`}>
                    {order.status}
                  </span>
                  <span className="font-bold text-gray-900 dark:text-white">${Number(order.total_amount).toFixed(2)}</span>
                </div>
              </div>
              <div className="space-y-2">
                {order.order_items?.slice(0, 3).map(item => (
                  <div key={item.id} className="flex items-center gap-3 text-sm">
                    <div className="w-10 h-10 rounded-lg bg-gray-50 dark:bg-gray-800 overflow-hidden flex items-center justify-center shrink-0">
                      {item.products?.image_url
                        ? <img src={item.products.image_url} alt={item.products?.name} className="w-full h-full object-cover" />
                        : <Package size={16} className="text-gray-400" />
                      }
                    </div>
                    <span className="text-gray-600 dark:text-gray-400 flex-1 line-clamp-1">{item.products?.name}</span>
                    <span className="text-gray-900 dark:text-white font-medium">×{item.quantity}</span>
                  </div>
                ))}
                {order.order_items?.length > 3 && (
                  <p className="text-sm text-gray-400">+{order.order_items.length - 3} more items</p>
                )}
              </div>
              <Link to={`/order-confirmation/${order.id}`} className="mt-3 text-sky-500 hover:text-sky-600 text-sm font-medium flex items-center gap-1">
                View Details <ChevronRight size={14} />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
