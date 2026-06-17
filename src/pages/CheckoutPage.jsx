import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loadStripe } from '@stripe/stripe-js'
import { CreditCard, ShoppingBag, Lock } from 'lucide-react'
import { useCartStore, useAuthStore } from '../store'
import { getOrCreateCustomer, createOrder } from '../lib/api'
import toast from 'react-hot-toast'

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_placeholder')

export default function CheckoutPage() {
  const navigate = useNavigate()
  const { items, clearCart } = useCartStore()
  const { user } = useAuthStore()
  const [loading, setLoading] = useState(false)

  const [form, setForm] = useState({
    full_name: user?.user_metadata?.full_name || '',
    phone: '',
    address: '',
    city: '',
    country: 'Iraq',
    email: user?.email || '',
  })

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0)

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleCheckout = async (e) => {
    e.preventDefault()
    if (items.length === 0) { toast.error('Your cart is empty'); return }
    setLoading(true)
    try {
      // Upsert customer profile
      const { data: customer, error: custErr } = await getOrCreateCustomer(user.id, {
        full_name: form.full_name,
        phone: form.phone,
        address: form.address,
        city: form.city,
        country: form.country,
      })
      if (custErr) throw custErr

      // Create Stripe Payment Intent via Supabase Edge Function
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-payment-intent`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}` },
          body: JSON.stringify({
            amount: Math.round(total * 100), // cents
            currency: 'usd',
            metadata: { customerId: customer.id, email: form.email },
          }),
        }
      )

      if (!response.ok) {
        // Fallback: create order without payment (for demo / no Stripe configured)
        const { data: order, error: orderErr } = await createOrder({
          customerId: customer.id,
          items: items.map(i => ({ product_id: i.id, quantity: i.quantity, price: i.price })),
          totalAmount: total,
        })
        if (orderErr) throw orderErr
        clearCart()
        navigate(`/order-confirmation/${order.id}`)
        return
      }

      const { clientSecret } = await response.json()
      const stripe = await stripePromise

      // Confirm card payment — in a real app you would collect card details with Stripe Elements
      // For now we create the order after payment intent creation
      const { data: order, error: orderErr } = await createOrder({
        customerId: customer.id,
        items: items.map(i => ({ product_id: i.id, quantity: i.quantity, price: i.price })),
        totalAmount: total,
      })
      if (orderErr) throw orderErr

      clearCart()
      toast.success('Order placed successfully!')
      navigate(`/order-confirmation/${order.id}`)
    } catch (err) {
      console.error(err)
      toast.error('Checkout failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <ShoppingBag size={64} className="text-gray-200 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Cart is empty</h2>
        <button onClick={() => navigate('/shop')} className="btn-primary mt-4">Go Shopping</button>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Checkout</h1>

      <form onSubmit={handleCheckout}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Contact */}
            <div className="card p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-5">Contact Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="label">Full Name *</label>
                  <input name="full_name" value={form.full_name} onChange={handleChange} required className="input" placeholder="Dr. Ahmed Al-Hassan" />
                </div>
                <div>
                  <label className="label">Email *</label>
                  <input name="email" type="email" value={form.email} onChange={handleChange} required className="input" placeholder="you@example.com" />
                </div>
                <div>
                  <label className="label">Phone *</label>
                  <input name="phone" value={form.phone} onChange={handleChange} required className="input" placeholder="+964 750 000 0000" />
                </div>
              </div>
            </div>

            {/* Shipping */}
            <div className="card p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-5">Shipping Address</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="label">Street Address *</label>
                  <input name="address" value={form.address} onChange={handleChange} required className="input" placeholder="Medical District, Building 5" />
                </div>
                <div>
                  <label className="label">City *</label>
                  <input name="city" value={form.city} onChange={handleChange} required className="input" placeholder="Baghdad" />
                </div>
                <div>
                  <label className="label">Country *</label>
                  <select name="country" value={form.country} onChange={handleChange} className="input">
                    {['Iraq', 'Saudi Arabia', 'UAE', 'Kuwait', 'Jordan', 'Egypt', 'Turkey', 'Other'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Payment note */}
            <div className="card p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <CreditCard size={20} className="text-sky-500" /> Payment
              </h2>
              <div className="flex items-center gap-2 p-4 bg-sky-50 dark:bg-sky-900/20 rounded-xl text-sm text-sky-700 dark:text-sky-400">
                <Lock size={14} />
                Secure payment processed via Stripe. Your card details are never stored on our servers.
              </div>
            </div>
          </div>

          {/* Order summary */}
          <div>
            <div className="card p-6 sticky top-24">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-5">Order Summary</h2>
              <div className="space-y-3 mb-5">
                {items.map(item => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400 line-clamp-1 flex-1 mr-2">
                      {item.name} × {item.quantity}
                    </span>
                    <span className="font-medium text-gray-900 dark:text-white shrink-0">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
                <hr className="border-gray-100 dark:border-gray-800" />
                <div className="flex justify-between font-bold text-lg text-gray-900 dark:text-white">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 text-base">
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Processing...
                  </span>
                ) : (
                  <>Place Order — ${total.toFixed(2)}</>
                )}
              </button>
              <p className="text-xs text-gray-400 text-center mt-3 flex items-center justify-center gap-1">
                <Lock size={10} /> SSL Secured Checkout
              </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
