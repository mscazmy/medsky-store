import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

const FAQS = [
  {
    q: 'Are all products certified and authentic?',
    a: 'Yes. Every product in our catalog is sourced directly from licensed manufacturers and distributors. We verify CE, ISO, and where applicable FDA certifications before listing any equipment.'
  },
  {
    q: 'Do you ship internationally?',
    a: 'We ship to over 50 countries worldwide. Shipping costs and estimated delivery times are calculated at checkout based on your location and order weight.'
  },
  {
    q: 'What payment methods do you accept?',
    a: 'We accept all major credit and debit cards (Visa, Mastercard, Amex) via Stripe\'s secure payment gateway. All transactions are encrypted and PCI-compliant.'
  },
  {
    q: 'Can I return a product?',
    a: 'We accept returns within 14 days of delivery for products in original, unused condition with all packaging intact. Contact our support team to initiate a return.'
  },
  {
    q: 'Do you offer bulk or institutional pricing?',
    a: 'Yes, we offer competitive pricing for hospitals, clinics, and government institutions purchasing in bulk. Contact us via the contact page or email sales@medsky.store.'
  },
  {
    q: 'How do I track my order?',
    a: 'Once your order ships, you\'ll receive a tracking number via email. You can also view order status from your account\'s Orders page.'
  },
  {
    q: 'Is technical support available after purchase?',
    a: 'Absolutely. Our team of medical equipment specialists provides post-purchase technical support via phone and email during business hours.'
  },
  {
    q: 'What is the warranty on your products?',
    a: 'Warranty periods vary by manufacturer, typically ranging from 1–3 years. Warranty details are listed on each product page under specifications.'
  },
]

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="card overflow-hidden">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between p-5 text-left gap-4">
        <span className="font-semibold text-gray-900 dark:text-white">{q}</span>
        <ChevronDown size={18} className={`text-sky-500 shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-5 pb-5 text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 pt-4">
          {a}
        </div>
      )}
    </div>
  )
}

export default function FAQPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
      <div className="text-center mb-12">
        <p className="text-sky-500 font-medium text-sm mb-2">Got Questions?</p>
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Frequently Asked Questions</h1>
        <p className="text-gray-500 dark:text-gray-400">Find answers to common questions about our products, shipping, and services.</p>
      </div>
      <div className="space-y-3">
        {FAQS.map(faq => <FAQItem key={faq.q} {...faq} />)}
      </div>
      <div className="text-center mt-12 p-8 card">
        <p className="text-gray-600 dark:text-gray-400 mb-4">Still have questions?</p>
        <a href="/contact" className="btn-primary px-8 py-3">Contact Our Team</a>
      </div>
    </div>
  )
}
