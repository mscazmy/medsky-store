import { useQuery } from '@tanstack/react-query'
import { Package, ShoppingBag, Users, DollarSign, AlertTriangle } from 'lucide-react'
import { getDashboardStats, getLowStockProducts, getAllOrders } from '../../lib/api'
import LoadingSpinner from '../../components/ui/LoadingSpinner'

const STATUS_COLORS = {
  pending: 'badge-warning',
  processing: 'badge-info',
  shipped: 'badge-info',
  delivered: 'badge-success',
  cancelled: 'badge-danger',
}

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({ queryKey: ['admin-stats'], queryFn: getDashboardStats })
  const { data: lowStock } = useQuery({ queryKey: ['low-stock'], queryFn: () => getLowStockProducts(10) })
  const { data: ordersData } = useQuery({ queryKey: ['all-orders'], queryFn: getAllOrders })

  if (isLoading) return <LoadingSpinner />

  const statCards = [
    { label: 'Total Products', value: stats?.products || 0, icon: Package, color: 'sky' },
    { label: 'Total Orders', value: stats?.orders || 0, icon: ShoppingBag, color: 'blue' },
    { label: 'Customers', value: stats?.customers || 0, icon: Users, color: 'green' },
    { label: 'Total Revenue', value: `$${(stats?.revenue || 0).toLocaleString()}`, icon: DollarSign, color: 'purple' },
  ]

  return (
    <div className="space-y-8">
      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</p>
              <div className={`w-10 h-10 rounded-xl bg-${color}-50 dark:bg-${color}-900/20 text-${color}-500 flex items-center justify-center`}>
                <Icon size={20} />
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent orders */}
        <div className="card p-5">
          <h2 className="font-bold text-gray-900 dark:text-white mb-4">Recent Orders</h2>
          <div className="space-y-3">
            {ordersData?.data?.slice(0, 6).map(order => (
              <div key={order.id} className="flex items-center justify-between py-2 border-b border-gray-50 dark:border-gray-800 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">#{order.id.slice(0, 8).toUpperCase()}</p>
                  <p className="text-xs text-gray-400">{order.customers?.full_name || 'Unknown'}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">${Number(order.total_amount).toFixed(2)}</p>
                  <span className={`badge ${STATUS_COLORS[order.status] || 'badge-info'} text-xs`}>{order.status}</span>
                </div>
              </div>
            ))}
            {(!ordersData?.data?.length) && (
              <p className="text-sm text-gray-400 text-center py-4">No orders yet</p>
            )}
          </div>
        </div>

        {/* Low stock alerts */}
        <div className="card p-5">
          <h2 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <AlertTriangle size={18} className="text-yellow-500" /> Low Stock Alerts
          </h2>
          <div className="space-y-3">
            {lowStock?.data?.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-4">All products well-stocked ✓</p>
            )}
            {lowStock?.data?.map(product => (
              <div key={product.id} className="flex items-center justify-between py-2 border-b border-gray-50 dark:border-gray-800 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white line-clamp-1">{product.name}</p>
                  <p className="text-xs font-mono text-gray-400">{product.sku}</p>
                </div>
                <span className={`badge ${product.stock_quantity === 0 ? 'badge-danger' : 'badge-warning'}`}>
                  {product.stock_quantity} left
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
