import { Shield, Award, Users, Globe, HeartPulse, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function AboutPage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-sky-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-sky-500 font-medium text-sm mb-3">About MedSky Store</p>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 dark:text-white mb-6">
            Trusted Partner in <span className="text-sky-400">Healthcare</span>
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
            Founded with a mission to make premium medical equipment accessible to healthcare professionals worldwide. 
            We combine decades of industry expertise with a commitment to quality and patient safety.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-white dark:bg-gray-950">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { value: '500+', label: 'Products', icon: HeartPulse },
              { value: '10K+', label: 'Customers', icon: Users },
              { value: '50+', label: 'Countries', icon: Globe },
              { value: '15+', label: 'Years Experience', icon: Award },
            ].map(({ value, label, icon: Icon }) => (
              <div key={label} className="text-center">
                <div className="w-14 h-14 rounded-2xl bg-sky-50 dark:bg-sky-900/20 text-sky-500 flex items-center justify-center mx-auto mb-3">
                  <Icon size={24} />
                </div>
                <p className="text-4xl font-extrabold text-gray-900 dark:text-white">{value}</p>
                <p className="text-gray-500 dark:text-gray-400 mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-sky-500 font-medium text-sm mb-2">Our Mission</p>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Empowering Healthcare Professionals</h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
                At MedSky, we believe every healthcare professional deserves access to the best tools. Our carefully curated selection of medical equipment spans diagnostic devices, monitoring systems, surgical instruments, and more.
              </p>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                Every product in our catalog undergoes rigorous quality verification to ensure it meets international medical standards including CE, ISO, and FDA certifications where applicable.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: Shield, title: 'Quality Certified', desc: 'All products meet international standards' },
                { icon: Truck, title: 'Global Delivery', desc: 'Fast, reliable shipping worldwide' },
                { icon: Award, title: 'Expert Team', desc: 'Medical equipment specialists' },
                { icon: HeartPulse, title: 'Patient Safety', desc: 'Safety is our top priority' },
              ].map(({ icon: Icon, title, desc }) => (
                <div key={title} className="card p-5">
                  <Icon size={20} className="text-sky-500 mb-3" />
                  <p className="font-semibold text-gray-900 dark:text-white text-sm">{title}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gradient-to-r from-sky-400 to-deep-blue text-white text-center">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="text-3xl font-bold mb-4">Ready to Equip Your Facility?</h2>
          <p className="text-sky-100 mb-8">Browse our full catalog of certified medical equipment.</p>
          <Link to="/shop" className="inline-flex items-center gap-2 bg-white text-sky-600 hover:bg-sky-50 font-semibold px-8 py-3 rounded-xl transition-colors">
            Shop Now
          </Link>
        </div>
      </section>
    </div>
  )
}
