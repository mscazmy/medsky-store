import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// ─── CART STORE ──────────────────────────────────────────────────────────────
export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      
      addItem: (product) => {
        const items = get().items
        const existing = items.find(i => i.id === product.id)
        if (existing) {
          set({ items: items.map(i => i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i) })
        } else {
          set({ items: [...items, { ...product, quantity: 1 }] })
        }
      },
      
      removeItem: (id) => set({ items: get().items.filter(i => i.id !== id) }),
      
      updateQuantity: (id, quantity) => {
        if (quantity <= 0) {
          get().removeItem(id)
          return
        }
        set({ items: get().items.map(i => i.id === id ? { ...i, quantity } : i) })
      },
      
      clearCart: () => set({ items: [] }),
      
      get totalItems() { return get().items.reduce((sum, i) => sum + i.quantity, 0) },
      get totalPrice() { return get().items.reduce((sum, i) => sum + i.price * i.quantity, 0) },
    }),
    { name: 'medsky-cart' }
  )
)

// ─── AUTH STORE ──────────────────────────────────────────────────────────────
export const useAuthStore = create((set) => ({
  user: null,
  isAdmin: false,
  loading: true,
  
  setUser: (user) => set({ user, loading: false }),
  setAdmin: (isAdmin) => set({ isAdmin }),
  setLoading: (loading) => set({ loading }),
  logout: () => set({ user: null, isAdmin: false }),
}))

// ─── THEME STORE ─────────────────────────────────────────────────────────────
export const useThemeStore = create(
  persist(
    (set, get) => ({
      dark: false,
      toggle: () => {
        const next = !get().dark
        set({ dark: next })
        document.documentElement.classList.toggle('dark', next)
      },
      init: () => {
        const dark = get().dark
        document.documentElement.classList.toggle('dark', dark)
      },
    }),
    { name: 'medsky-theme' }
  )
)

// ─── WISHLIST STORE ──────────────────────────────────────────────────────────
export const useWishlistStore = create(
  persist(
    (set, get) => ({
      items: [],
      toggle: (productId) => {
        const items = get().items
        if (items.includes(productId)) {
          set({ items: items.filter(id => id !== productId) })
        } else {
          set({ items: [...items, productId] })
        }
      },
      has: (productId) => get().items.includes(productId),
      clear: () => set({ items: [] }),
    }),
    { name: 'medsky-wishlist' }
  )
)
