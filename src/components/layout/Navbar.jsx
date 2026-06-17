import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { 
  ShoppingCart, Heart, Search, Sun, Moon, Menu, X, 
  ChevronDown, User, LogOut, Package, LayoutDashboard
} from 'lucide-react'
import { useCartStore, useAuthStore, useThemeStore, useWishlistStore } from '../../store'
import { signOut } from '../../lib/supabase'
import toast from 'react-hot-toast'

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  const navigate = useNavigate()
  const location = useLocation()
  const { dark, toggle } = useThemeStore()
  const totalItems = useCartStore(s => s.items.reduce((sum, i) => sum + i.quantity, 0))
  const wishlistCount = useWishlistStore(s => s.items.length)
  const { user, isAdmin } = useAuthStore()
  const { logout } = useAuthStore()

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    setUserMenuOpen(false)
  }, [location.pathname])

  const handleLogout = async () => {
    await signOut()
    logout()
    toast.success('Signed out successfully')
    navigate('/')
  }

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
      setSearchOpen(false)
      setSearchQuery('')
    }
  }

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/shop', label: 'Shop' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
    { to: '/faq', label: 'FAQ' },
  ]

  return (
    <>
      <header className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled ? 'bg-white/95 dark:bg-gray-950/95 backdrop-blur shadow-md' : 'bg-white dark:bg-gray-950 border-b border-gray-100 dark:border-gray-800'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 shrink-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-400 to-deep-blue flex items-center justify-center shadow-sm">
                <span className="text-white font-bold text-sm">M</span>
              </div>
              <span className="text-xl font-extrabold text-gray-900 dark:text-white">
                Med<span className="text-sky-400">Sky</span>
              </span>
            </Link>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    location.pathname === link.to
                      ? 'text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-900/20'
                      : 'text-gray-600 dark:text-gray-300 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-1">
              <button onClick={() => setSearchOpen(true)} className="btn-ghost p-2 rounded-lg hidden sm:flex">
                <Search size={20} />
              </button>

              <button onClick={toggle} className="btn-ghost p-2 rounded-lg">
                {dark ? <Sun size={20} /> : <Moon size={20} />}
              </button>

              <Link to="/wishlist" className="btn-ghost p-2 rounded-lg relative hidden sm:flex">
                <Heart size={20} />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              <Link to="/cart" className="btn-ghost p-2 rounded-lg relative">
                <ShoppingCart size={20} />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-sky-400 text-white text-xs rounded-full flex items-center justify-center font-bold">
                    {totalItems > 9 ? '9+' : totalItems}
                  </span>
                )}
              </Link>

              {/* User menu */}
              {user ? (
                <div className="relative hidden sm:block">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 btn-ghost px-3 py-2 rounded-lg"
                  >
                    <div className="w-7 h-7 rounded-full bg-sky-100 dark:bg-sky-900 text-sky-600 dark:text-sky-300 flex items-center justify-center text-xs font-bold">
                      {user.email?.[0]?.toUpperCase()}
                    </div>
                    <ChevronDown size={14} className={`transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-100 dark:border-gray-800 py-2 z-50">
                      <Link to="/profile" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300">
                        <User size={14} /> My Profile
                      </Link>
                      <Link to="/orders" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300">
                        <Package size={14} /> My Orders
                      </Link>
                      {isAdmin && (
                        <Link to="/admin" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 text-sky-600 dark:text-sky-400 font-medium">
                          <LayoutDashboard size={14} /> Admin Panel
                        </Link>
                      )}
                      <hr className="my-1 border-gray-100 dark:border-gray-800" />
                      <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 text-red-600 dark:text-red-400">
                        <LogOut size={14} /> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link to="/login" className="btn-primary text-sm py-2 hidden sm:flex">
                  Sign In
                </Link>
              )}

              {/* Mobile menu toggle */}
              <button onClick={() => setMenuOpen(!menuOpen)} className="btn-ghost p-2 rounded-lg md:hidden">
                {menuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950 py-4 px-4 space-y-2">
            <form onSubmit={handleSearch} className="flex gap-2 mb-4">
              <input
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="input"
              />
              <button type="submit" className="btn-primary">
                <Search size={16} />
              </button>
            </form>
            {navLinks.map(link => (
              <Link key={link.to} to={link.to} className="block px-4 py-2.5 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800">
                {link.label}
              </Link>
            ))}
            <Link to="/wishlist" className="block px-4 py-2.5 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800">
              Wishlist {wishlistCount > 0 && <span className="ml-1 badge badge-info">{wishlistCount}</span>}
            </Link>
            {user ? (
              <>
                <Link to="/profile" className="block px-4 py-2.5 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300">My Profile</Link>
                <Link to="/orders" className="block px-4 py-2.5 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300">My Orders</Link>
                {isAdmin && <Link to="/admin" className="block px-4 py-2.5 rounded-lg text-sm font-medium text-sky-600">Admin Panel</Link>}
                <button onClick={handleLogout} className="block w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium text-red-600">Sign Out</button>
              </>
            ) : (
              <Link to="/login" className="block btn-primary text-center">Sign In</Link>
            )}
          </div>
        )}
      </header>

      {/* Search overlay */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black/50 backdrop-blur-sm" onClick={() => setSearchOpen(false)}>
          <form onSubmit={handleSearch} className="w-full max-w-xl mx-4" onClick={e => e.stopPropagation()}>
            <div className="flex gap-3 bg-white dark:bg-gray-900 rounded-2xl p-3 shadow-2xl">
              <input
                autoFocus
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search for medical equipment..."
                className="input border-0 focus:ring-0 text-lg"
              />
              <button type="submit" className="btn-primary px-4">
                <Search size={18} />
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}
