import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getProducts, updateProduct } from '../../lib/api'
import { BarChart3, Edit, Check, X } from 'lucide-react'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

export default function AdminInventory() {
  const [editing, setEditing] = useState(null)
  const [newQty, setNewQty] = useState('')
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({ queryKey: ['products-admin'], queryFn: () => getProducts({ limit: 200, sort: 'newest' }) })

  const updateMutation = useMutation({
    mutationFn: ({ id, qty }) => updateProduct(id, { stock_quantity: parseInt(qty) }),
    onSuccess: () => { toast.success('Stock updated'); qc.invalidateQueries(['products-admin']); setEditing(null) },
    onError: () => toast.error('Failed to update stock'),
  })

  const startEdit = (product) => { setEditing(product.id); setNewQty(String(product.stock_quantity)) }

  const products = data?.data || []
  const lowStock = products.filter(p => p.stock_quantity < 10).length
  const outOfStock = products.filter(p => p.stock_quantity === 0).length

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
        <BarChart3 size={24} className="text-sky-500" /> Inventory Management
      </h1>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="card p-4 text-center">
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{products.length}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Products</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-3xl font-bold text-yellow-500">{lowStock}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">Low Stock (&lt;10)</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-3xl font-bold text-red-500">{outOfStock}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">Out of Stock</p>
        </div>
      </div>

      {isLoading ? <LoadingSpinner /> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  {['Product', 'SKU', 'Category', 'Stock', 'Status', 'Update'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {products.sort((a, b) => a.stock_quantity - b.stock_quantity).map(p => (
                  <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white max-w-[200px] truncate">{p.name}</td>
                    <td className="px-4 py-3 font-mono text-gray-400 text-xs">{p.sku || '-'}</td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{p.categories?.name || '-'}</td>
                    <td className="px-4 py-3 font-bold text-gray-900 dark:text-white">{p.stock_quantity}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${p.stock_quantity === 0 ? 'badge-danger' : p.stock_quantity < 10 ? 'badge-warning' : 'badge-success'}`}>
                        {p.stock_quantity === 0 ? 'Out of Stock' : p.stock_quantity < 10 ? 'Low Stock' : 'In Stock'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {editing === p.id ? (
                        <div className="flex items-center gap-2">
                          <input type="number" value={newQty} onChange={e => setNewQty(e.target.value)} className="input w-20 text-sm py-1" min="0" />
                          <button onClick={() => updateMutation.mutate({ id: p.id, qty: newQty })} className="p-1.5 text-green-500 hover:bg-green-50 rounded-lg"><Check size={14} /></button>
                          <button onClick={() => setEditing(null)} className="p-1.5 text-gray-400 hover:bg-gray-50 rounded-lg"><X size={14} /></button>
                        </div>
                      ) : (
                        <button onClick={() => startEdit(p)} className="flex items-center gap-1 text-sky-500 hover:text-sky-600 text-xs font-medium">
                          <Edit size={13} /> Edit
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
