import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { CheckCircle, Package, Home, ShoppingBag } from 'lucide-react'
import { supabase } from '../lib/supabase'
import LoadingSpinner from '../components/ui/LoadingSpinner'

export default function OrderConfirmation() {
  const { id } = useParams()

  const { data, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('orders')
        .select('*, order_items(*, products(name, price, image_url))')
        .eq('id', id)
        .single()
      if (error) throw error
      return data
    },
  })

  if (isLoading) return <LoadingSpinner />

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 text-center">
      <div className="flex justify-center mb-6">
        <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
          <CheckCircle size={48} className="text-green-500" />
        </div>
      </div>
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Order Confirmed!</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-8">
        Thank you for your order. We'll send you a confirmation email shortly.
      </p>

      {data && (
        <div className="card p-6 text-left mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Package size={18} className="text-sky-500" /> Order Details
            </h2>
            <span className="badge badge-info">#{data.id.slice(0, 8).toUpperCase()}</span>
          </div>
          <div className="space-y-3">
            {data.order_items?.map(item => (
              <div key={item.id} className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-gray-50 dark:bg-gray-800 flex items-center justify-center overflow-hidden">
                  {item.products?.image_url
                    ? <img src={item.products.image_url} alt={item.products?.name} className="w-full h-full object-cover" />
                    : <ShoppingBag size={20} className="text-gray-400" />
                  }
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900 dark:text-white text-sm">{item.products?.name}</p>
                  <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                </div>
                <p className="font-semibold text-gray-900 dark:text-white">
                  ${(item.unit_price * item.quantity).toFixed(2)}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 flex justify-between font-bold text-gray-900 dark:text-white">
            <span>Total</span>
            <span>${Number(data.total_amount).toFixed(2)}</span>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link to="/" className="btn-primary px-8 py-3">
          <Home size={18} /> Back to Home
        </Link>
        <Link to="/orders" className="btn-outline px-8 py-3">
          View My Orders
        </Link>
      </div>
    </div>
  )
}
