import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getAllOrders, updateOrderStatus } from '../../lib/api'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import Modal from '../../components/ui/Modal'
import toast from 'react-hot-toast'

const STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']
const STATUS_COLORS = {
  pending: 'badge-warning', processing: 'badge-info', shipped: 'badge-info',
  delivered: 'badge-success', cancelled: 'badge-danger',
}

export default function AdminOrders() {
  const [selected, setSelected] = useState(null)
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({ queryKey: ['all-orders'], queryFn: getAllOrders })

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => updateOrderStatus(id, status),
    onSuccess: () => { toast.success('Order status updated'); qc.invalidateQueries(['all-orders']) },
    onError: () => toast.error('Failed to update status'),
  })

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Orders</h1>

      {isLoading ? <LoadingSpinner /> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  {['Order', 'Customer', 'Date', 'Items', 'Total', 'Status', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {data?.data?.map(order => (
                  <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-4 py-3 font-mono text-gray-900 dark:text-white font-medium">#{order.id.slice(0, 8).toUpperCase()}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{order.customers?.full_name || 'Unknown'}</td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400 whitespace-nowrap">{new Date(order.created_at).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{order.order_items?.length || 0} items</td>
                    <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">${Number(order.total_amount).toFixed(2)}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${STATUS_COLORS[order.status] || 'badge-info'}`}>{order.status}</span>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => setSelected(order)} className="text-sky-500 hover:underline text-xs font-medium">
                        View / Update
                      </button>
                    </td>
                  </tr>
                ))}
                {!data?.data?.length && (
                  <tr><td colSpan={7} className="text-center py-12 text-gray-400">No orders yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Order detail modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title={`Order #${selected?.id.slice(0, 8).toUpperCase()}`} size="lg">
        {selected && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-400">Customer</p>
                <p className="font-semibold text-gray-900 dark:text-white">{selected.customers?.full_name || 'Unknown'}</p>
              </div>
              <div>
                <p className="text-gray-400">Date</p>
                <p className="font-semibold text-gray-900 dark:text-white">{new Date(selected.created_at).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-gray-400">Phone</p>
                <p className="font-semibold text-gray-900 dark:text-white">{selected.customers?.phone || '-'}</p>
              </div>
              <div>
                <p className="text-gray-400">Total</p>
                <p className="font-bold text-xl text-gray-900 dark:text-white">${Number(selected.total_amount).toFixed(2)}</p>
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold text-gray-900 dark:text-white mb-2">Items</p>
              <div className="space-y-2">
                {selected.order_items?.map(item => (
                  <div key={item.id} className="flex justify-between text-sm p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <span className="text-gray-700 dark:text-gray-300">{item.products?.name} × {item.quantity}</span>
                    <span className="font-medium text-gray-900 dark:text-white">${(item.unit_price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold text-gray-900 dark:text-white mb-2">Update Status</p>
              <div className="flex flex-wrap gap-2">
                {STATUSES.map(s => (
                  <button
                    key={s}
                    onClick={() => statusMutation.mutate({ id: selected.id, status: s })}
                    className={`badge text-sm py-1.5 px-3 cursor-pointer hover:opacity-80 transition-opacity ${STATUS_COLORS[s] || 'badge-info'} ${selected.status === s ? 'ring-2 ring-offset-1 ring-sky-400' : ''}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
