import { useState } from 'react'
import { Phone, Mail, MapPin, Clock, Send } from 'lucide-react'
import toast from 'react-hot-toast'

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [loading, setLoading] = useState(false)

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    await new Promise(r => setTimeout(r, 1000))
    toast.success('Message sent! We\'ll get back to you shortly.')
    setForm({ name: '', email: '', subject: '', message: '' })
    setLoading(false)
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-12">
        <p className="text-sky-500 font-medium text-sm mb-2">Get In Touch</p>
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Contact Us</h1>
        <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
          Our team of medical equipment specialists is ready to help you with product inquiries, technical support, and bulk orders.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Contact Info */}
        <div className="space-y-5">
          {[
            { icon: Phone, title: 'Phone', lines: ['+964 750 000 0000', '+964 770 000 0000'] },
            { icon: Mail, title: 'Email', lines: ['info@medsky.store', 'support@medsky.store'] },
            { icon: MapPin, title: 'Address', lines: ['Medical District', 'Baghdad, Iraq'] },
            { icon: Clock, title: 'Business Hours', lines: ['Sun-Thu: 8am – 6pm', 'Sat: 9am – 3pm'] },
          ].map(({ icon: Icon, title, lines }) => (
            <div key={title} className="card p-5 flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-900/20 text-sky-500 flex items-center justify-center shrink-0">
                <Icon size={18} />
              </div>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">{title}</p>
                {lines.map(l => <p key={l} className="text-sm text-gray-500 dark:text-gray-400">{l}</p>)}
              </div>
            </div>
          ))}
        </div>

        {/* Form */}
        <div className="lg:col-span-2 card p-8">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Send a Message</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Your Name *</label>
                <input name="name" value={form.name} onChange={handleChange} required className="input" placeholder="Dr. Ahmed" />
              </div>
              <div>
                <label className="label">Email Address *</label>
                <input name="email" type="email" value={form.email} onChange={handleChange} required className="input" placeholder="you@example.com" />
              </div>
            </div>
            <div>
              <label className="label">Subject *</label>
              <select name="subject" value={form.subject} onChange={handleChange} required className="input">
                <option value="">Select a subject</option>
                <option>Product Inquiry</option>
                <option>Technical Support</option>
                <option>Bulk Order</option>
                <option>Shipping & Delivery</option>
                <option>Returns & Refunds</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="label">Message *</label>
              <textarea name="message" value={form.message} onChange={handleChange} required rows={5} className="input resize-none" placeholder="How can we help you?" />
            </div>
            <button type="submit" disabled={loading} className="btn-primary py-3 w-full justify-center text-base">
              {loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Send size={18} /> Send Message</>}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
