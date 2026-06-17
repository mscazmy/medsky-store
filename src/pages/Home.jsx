import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, Shield, Truck, HeartPulse, Award, ChevronRight, Stethoscope } from 'lucide-react'
import { getProducts, getCategories } from '../lib/api'
import ProductCard from '../components/shop/ProductCard'
import { ProductCardSkeleton } from '../components/ui/Skeleton'

const CATEGORY_ICONS = {
  'Diagnostic Equipment': '🔬',
  'Monitoring Devices': '📡',
  'Surgical Instruments': '🔪',
  'Hospital Furniture': '🛏️',
  'Laboratory Equipment': '⚗️',
  'Mobility Aids': '♿',
  'Home Healthcare Devices': '🏠',
  'Emergency Equipment': '🚨',
}

export default function Home() {
  const { data: featuredData, isLoading: loadingProducts } = useQuery({
    queryKey: ['products', 'featured'],
    queryFn: () => getProducts({ featured: true, limit: 8 }),
  })

  const { data: categoriesData, isLoading: loadingCats } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  })

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-sky-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-950 dark:to-gray-900 pt-12 pb-20">
        <div className="absolute inset-0 bg-grid-pattern opacity-5" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8 animate-fade-in">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-sky-100 dark:bg-sky-900/30 text-sky-700 dark:text-sky-400 rounded-full text-sm font-medium">
                <Stethoscope size={16} />
                Trusted Medical Equipment Store
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 dark:text-white leading-tight">
                Elevating{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-deep-blue">
                  Healthcare
                </span>{' '}
                with Premium Equipment
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400 max-w-lg leading-relaxed">
                Discover a comprehensive range of certified medical equipment and devices. From diagnostics to emergency care — quality you can trust.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/shop" className="btn-primary text-base px-8 py-3">
                  Shop Now <ArrowRight size={18} />
                </Link>
                <Link to="/about" className="btn-outline text-base px-8 py-3">
                  Learn More
                </Link>
              </div>
              <div className="flex items-center gap-6 pt-2">
                {[['500+', 'Products'], ['50+', 'Countries'], ['10K+', 'Customers']].map(([num, label]) => (
                  <div key={label}>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{num}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="hidden lg:flex justify-center relative">
              <div className="relative w-96 h-96">
                <div className="absolute inset-0 bg-gradient-to-br from-sky-200 to-blue-200 dark:from-sky-900/30 dark:to-blue-900/30 rounded-full blur-3xl opacity-60" />
                <div className="relative w-full h-full flex items-center justify-center">
                  <div className="w-72 h-72 rounded-3xl bg-gradient-to-br from-sky-400 to-deep-blue shadow-2xl flex items-center justify-center">
                    <HeartPulse size={120} className="text-white opacity-90" />
                  </div>
                </div>
                {/* Floating cards */}
                <div className="absolute -top-4 -right-4 bg-white dark:bg-gray-900 rounded-xl p-3 shadow-lg border border-gray-100 dark:border-gray-800">
                  <p className="text-xs text-gray-500">Active Orders</p>
                  <p className="text-xl font-bold text-sky-600">2,847</p>
                </div>
                <div className="absolute -bottom-4 -left-4 bg-white dark:bg-gray-900 rounded-xl p-3 shadow-lg border border-gray-100 dark:border-gray-800">
                  <p className="text-xs text-gray-500">Satisfaction Rate</p>
                  <p className="text-xl font-bold text-green-600">98.5%</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Shield, title: 'Certified Quality', desc: 'ISO & CE certified products' },
              { icon: Truck, title: 'Fast Shipping', desc: 'Worldwide express delivery' },
              { icon: HeartPulse, title: '24/7 Support', desc: 'Expert technical assistance' },
              { icon: Award, title: 'Best Prices', desc: 'Competitive market pricing' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="text-center p-6 rounded-2xl bg-gray-50 dark:bg-gray-900 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-xl bg-sky-100 dark:bg-sky-900/30 text-sky-500 dark:text-sky-400 flex items-center justify-center mx-auto mb-3">
                  <Icon size={22} />
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <p className="text-sky-500 font-medium text-sm mb-1">Browse By Category</p>
              <h2 className="section-title">Medical Categories</h2>
            </div>
            <Link to="/shop" className="btn-outline hidden sm:flex">
              View All <ChevronRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {loadingCats
              ? Array(8).fill(0).map((_, i) => (
                  <div key={i} className="skeleton h-32 rounded-2xl" />
                ))
              : categoriesData?.data?.map(cat => (
                  <Link
                    key={cat.id}
                    to={`/category/${cat.id}`}
                    className="group card p-6 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 text-center"
                  >
                    <span className="text-4xl mb-3 block">{CATEGORY_ICONS[cat.name] || '🏥'}</span>
                    <h3 className="font-semibold text-sm text-gray-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                      {cat.name}
                    </h3>
                  </Link>
                ))
            }
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <p className="text-sky-500 font-medium text-sm mb-1">Handpicked for You</p>
              <h2 className="section-title">Featured Products</h2>
            </div>
            <Link to="/shop" className="btn-outline hidden sm:flex">
              View All <ChevronRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {loadingProducts
              ? Array(8).fill(0).map((_, i) => <ProductCardSkeleton key={i} />)
              : featuredData?.data?.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))
            }
          </div>
          <div className="text-center mt-10">
            <Link to="/shop" className="btn-primary text-base px-10 py-3">
              Explore All Products <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-16 bg-gradient-to-r from-sky-400 to-deep-blue text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Need Help Choosing Equipment?</h2>
          <p className="text-sky-100 text-lg mb-8">
            Our team of medical equipment specialists is ready to assist you find the right solution for your healthcare facility.
          </p>
          <Link to="/contact" className="inline-flex items-center gap-2 bg-white text-sky-600 hover:bg-sky-50 font-semibold px-8 py-3 rounded-xl transition-colors">
            Contact Our Experts <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  )
}
