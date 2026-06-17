import { useState, useEffect } from 'react'
import { User, Save } from 'lucide-react'
import { useAuthStore } from '../store'
import { updateCustomer } from '../lib/api'
import { supabase } from '../lib/supabase'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { user } = useAuthStore()
  const [form, setForm] = useState({ full_name: '', phone: '', address: '', city: '', country: 'Iraq' })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!user) return
    supabase.from('customers').select('*').eq('id', user.id).single().then(({ data }) => {
      if (data) setForm(data)
    })
  }, [user])

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    const { error } = await updateCustomer(user.id, form)
    if (error) toast.error('Failed to save profile')
    else toast.success('Profile updated!')
    setLoading(false)
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 flex items-center gap-3">
        <User size={28} className="text-sky-500" /> My Profile
      </h1>

      <div className="card p-6 mb-6">
        <p className="text-sm text-gray-500 dark:text-gray-400">Signed in as</p>
        <p className="font-semibold text-gray-900 dark:text-white">{user?.email}</p>
      </div>

      <div className="card p-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-5">Personal Information</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Full Name</label>
            <input name="full_name" value={form.full_name || ''} onChange={handleChange} className="input" placeholder="Dr. Ahmed Al-Hassan" />
          </div>
          <div>
            <label className="label">Phone Number</label>
            <input name="phone" value={form.phone || ''} onChange={handleChange} className="input" placeholder="+964 750 000 0000" />
          </div>
          <div>
            <label className="label">Street Address</label>
            <input name="address" value={form.address || ''} onChange={handleChange} className="input" placeholder="Medical District, Building 5" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">City</label>
              <input name="city" value={form.city || ''} onChange={handleChange} className="input" placeholder="Baghdad" />
            </div>
            <div>
              <label className="label">Country</label>
              <select name="country" value={form.country || 'Iraq'} onChange={handleChange} className="input">
                {['Iraq', 'Saudi Arabia', 'UAE', 'Kuwait', 'Jordan', 'Egypt', 'Turkey', 'Other'].map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary py-3 w-full justify-center">
            {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Save size={16} /> Save Changes</>}
          </button>
        </form>
      </div>
    </div>
  )
}
