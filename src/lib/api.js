import { supabase } from './supabase'

// ─── PRODUCTS ───────────────────────────────────────────────────────────────

export const getProducts = async ({ categoryId, search, sort, featured, limit = 20, offset = 0 } = {}) => {
  let query = supabase
    .from('products')
    .select(`*, categories(name)`)
    .eq('stock_quantity', undefined)

  // reset the stock filter — we want all in-stock or out-of-stock
  query = supabase.from('products').select(`*, categories(name)`)

  if (categoryId) query = query.eq('category_id', categoryId)
  if (featured) query = query.eq('featured', true)
  if (search) query = query.ilike('name', `%${search}%`)

  switch (sort) {
    case 'price_asc': query = query.order('price', { ascending: true }); break
    case 'price_desc': query = query.order('price', { ascending: false }); break
    case 'newest': query = query.order('created_at', { ascending: false }); break
    default: query = query.order('featured', { ascending: false }).order('created_at', { ascending: false })
  }

  query = query.range(offset, offset + limit - 1)
  const { data, error, count } = await query
  return { data, error, count }
}

export const getProduct = async (id) => {
  const { data, error } = await supabase
    .from('products')
    .select(`*, categories(id, name)`)
    .eq('id', id)
    .single()
  return { data, error }
}

export const getProductReviews = async (productId) => {
  const { data, error } = await supabase
    .from('reviews')
    .select('*, profiles:user_id(full_name)')
    .eq('product_id', productId)
    .order('created_at', { ascending: false })
  return { data, error }
}

export const addReview = async ({ productId, userId, rating, comment }) => {
  const { data, error } = await supabase
    .from('reviews')
    .insert({ product_id: productId, user_id: userId, rating, comment })
    .select()
    .single()
  return { data, error }
}

// ─── CATEGORIES ─────────────────────────────────────────────────────────────

export const getCategories = async () => {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('name')
  return { data, error }
}

export const getCategory = async (id) => {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('id', id)
    .single()
  return { data, error }
}

// ─── ORDERS ─────────────────────────────────────────────────────────────────

export const createOrder = async ({ customerId, items, totalAmount }) => {
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({ customer_id: customerId, total_amount: totalAmount, status: 'pending', payment_status: 'pending' })
    .select()
    .single()

  if (orderError) return { error: orderError }

  const orderItems = items.map(item => ({
    order_id: order.id,
    product_id: item.product_id,
    quantity: item.quantity,
    unit_price: item.price,
  }))

  const { error: itemsError } = await supabase.from('order_items').insert(orderItems)
  if (itemsError) return { error: itemsError }

  return { data: order }
}

export const getOrders = async (customerId) => {
  const { data, error } = await supabase
    .from('orders')
    .select(`*, order_items(*, products(name, image_url))`)
    .eq('customer_id', customerId)
    .order('created_at', { ascending: false })
  return { data, error }
}

export const getAllOrders = async () => {
  const { data, error } = await supabase
    .from('orders')
    .select(`*, customers(full_name, phone), order_items(*, products(name))`)
    .order('created_at', { ascending: false })
  return { data, error }
}

export const updateOrderStatus = async (id, status) => {
  const { data, error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', id)
    .select()
    .single()
  return { data, error }
}

// ─── CUSTOMERS ───────────────────────────────────────────────────────────────

export const getOrCreateCustomer = async (userId, profileData) => {
  const { data: existing } = await supabase
    .from('customers')
    .select('*')
    .eq('id', userId)
    .single()

  if (existing) return { data: existing }

  const { data, error } = await supabase
    .from('customers')
    .insert({ id: userId, ...profileData })
    .select()
    .single()
  return { data, error }
}

export const updateCustomer = async (userId, updates) => {
  const { data, error } = await supabase
    .from('customers')
    .upsert({ id: userId, ...updates })
    .select()
    .single()
  return { data, error }
}

export const getAllCustomers = async () => {
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .order('full_name')
  return { data, error }
}

// ─── WISHLIST ────────────────────────────────────────────────────────────────

export const getWishlist = async (userId) => {
  const { data, error } = await supabase
    .from('wishlist')
    .select(`*, products(*)`)
    .eq('user_id', userId)
  return { data, error }
}

export const addToWishlist = async (userId, productId) => {
  const { data, error } = await supabase
    .from('wishlist')
    .insert({ user_id: userId, product_id: productId })
    .select()
    .single()
  return { data, error }
}

export const removeFromWishlist = async (userId, productId) => {
  const { error } = await supabase
    .from('wishlist')
    .delete()
    .eq('user_id', userId)
    .eq('product_id', productId)
  return { error }
}

// ─── ADMIN ───────────────────────────────────────────────────────────────────

export const getDashboardStats = async () => {
  const [products, orders, customers, revenue] = await Promise.all([
    supabase.from('products').select('id', { count: 'exact', head: true }),
    supabase.from('orders').select('id', { count: 'exact', head: true }),
    supabase.from('customers').select('id', { count: 'exact', head: true }),
    supabase.from('orders').select('total_amount').eq('payment_status', 'paid'),
  ])

  const totalRevenue = revenue.data?.reduce((sum, o) => sum + Number(o.total_amount), 0) || 0

  return {
    products: products.count || 0,
    orders: orders.count || 0,
    customers: customers.count || 0,
    revenue: totalRevenue,
  }
}

export const getLowStockProducts = async (threshold = 10) => {
  const { data, error } = await supabase
    .from('products')
    .select('id, name, stock_quantity, sku')
    .lt('stock_quantity', threshold)
    .order('stock_quantity')
  return { data, error }
}

export const createProduct = async (product) => {
  const { data, error } = await supabase.from('products').insert(product).select().single()
  return { data, error }
}

export const updateProduct = async (id, updates) => {
  const { data, error } = await supabase.from('products').update(updates).eq('id', id).select().single()
  return { data, error }
}

export const deleteProduct = async (id) => {
  const { error } = await supabase.from('products').delete().eq('id', id)
  return { error }
}

export const createCategory = async (category) => {
  const { data, error } = await supabase.from('categories').insert(category).select().single()
  return { data, error }
}

export const updateCategory = async (id, updates) => {
  const { data, error } = await supabase.from('categories').update(updates).eq('id', id).select().single()
  return { data, error }
}

export const deleteCategory = async (id) => {
  const { error } = await supabase.from('categories').delete().eq('id', id)
  return { error }
}

export const getAllReviews = async () => {
  const { data, error } = await supabase
    .from('reviews')
    .select(`*, products(name), profiles:user_id(full_name)`)
    .order('created_at', { ascending: false })
  return { data, error }
}

export const deleteReview = async (id) => {
  const { error } = await supabase.from('reviews').delete().eq('id', id)
  return { error }
}
