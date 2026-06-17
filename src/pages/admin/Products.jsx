import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Edit, Trash2, Search, Package } from 'lucide-react'
import { getProducts, getCategories, createProduct, updateProduct, deleteProduct } from '../../lib/api'
import Modal from '../../components/ui/Modal'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

const EMPTY = { name: '', sku: '', category_id: '', price: '', compare_price: '', stock_quantity: '', short_description: '', description: '', image_url: '', featured: false }

export default function AdminProducts() {
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({ queryKey: ['products-admin'], queryFn: () => getProducts({ limit: 200 }) })
  const { data: cats } = useQuery({ queryKey: ['categories'], queryFn: getCategories })

  const saveMutation = useMutation({
    mutationFn: async (f) => {
      const payload = { ...f, price: parseFloat(f.price), compare_price: f.compare_price ? parseFloat(f.compare_price) : null, stock_quantity: parseInt(f.stock_quantity) || 0 }
      if (editing) return updateProduct(editing.id, payload)
      return createProduct(payload)
    },
    onSuccess: () => { toast.success(editing ? 'Product updated' : 'Product created'); qc.invalidateQueries(['products-admin']); setModal(false) },
    onError: () => toast.error('Failed to save product'),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => { toast.success('Product deleted'); qc.invalidateQueries(['products-admin']) },
    onError: () => toast.error('Failed to delete product'),
  })

  const openCreate = () => { setEditing(null); setForm(EMPTY); setModal(true) }
  const openEdit = (p) => { setEditing(p); setForm({ ...p, compare_price: p.compare_price || '' }); setModal(true) }
  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const handleSubmit = e => { e.preventDefault(); saveMutation.mutate(form) }

  const filtered = data?.data?.filter(p => p.name.toLowerCase().includes(search.toLowerCase())) || []

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Products</h1>
        <div className="flex gap-3">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..." className="input pl-9 text-sm w-52" />
          </div>
          <button onClick={openCreate} className="btn-primary text-sm">
            <Plus size={16} /> Add Product
          </button>
        </div>
      </div>

      {isLoading ? <LoadingSpinner /> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  {['Product', 'SKU', 'Category', 'Price', 'Stock', 'Featured', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {filtered.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center overflow-hidden shrink-0">
                          {p.image_url ? <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" /> : <Package size={16} className="text-gray-400" />}
                        </div>
                        <span className="font-medium text-gray-900 dark:text-white line-clamp-1 max-w-[180px]">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-gray-500 dark:text-gray-400 text-xs">{p.sku || '-'}</td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{p.categories?.name || '-'}</td>
                    <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">${Number(p.price).toFixed(2)}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${p.stock_quantity <= 0 ? 'badge-danger' : p.stock_quantity < 10 ? 'badge-warning' : 'badge-success'}`}>
                        {p.stock_quantity}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {p.featured ? <span className="badge badge-info">Yes</span> : <span className="text-gray-400 text-xs">-</span>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(p)} className="p-1.5 text-sky-500 hover:bg-sky-50 dark:hover:bg-sky-900/20 rounded-lg">
                          <Edit size={15} />
                        </button>
                        <button onClick={() => { if (confirm('Delete this product?')) deleteMutation.mutate(p.id) }} className="p-1.5 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={7} className="text-center py-12 text-gray-400">No products found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Product' : 'Add Product'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Product Name *</label>
              <input name="name" value={form.name} onChange={handleChange} required className="input" />
            </div>
            <div>
              <label className="label">SKU</label>
              <input name="sku" value={form.sku} onChange={handleChange} className="input" placeholder="MED-001" />
            </div>
            <div>
              <label className="label">Category</label>
              <select name="category_id" value={form.category_id} onChange={handleChange} className="input">
                <option value="">— None —</option>
                {cats?.data?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Price *</label>
              <input name="price" type="number" step="0.01" value={form.price} onChange={handleChange} required className="input" />
            </div>
            <div>
              <label className="label">Compare Price</label>
              <input name="compare_price" type="number" step="0.01" value={form.compare_price} onChange={handleChange} className="input" />
            </div>
            <div>
              <label className="label">Stock Quantity *</label>
              <input name="stock_quantity" type="number" value={form.stock_quantity} onChange={handleChange} required className="input" />
            </div>
            <div>
              <label className="label">Image URL</label>
              <input name="image_url" value={form.image_url} onChange={handleChange} className="input" placeholder="https://..." />
            </div>
            <div className="col-span-2">
              <label className="label">Short Description</label>
              <input name="short_description" value={form.short_description} onChange={handleChange} className="input" />
            </div>
            <div className="col-span-2">
              <label className="label">Full Description</label>
              <textarea name="description" value={form.description} onChange={handleChange} rows={3} className="input resize-none" />
            </div>
            <div className="col-span-2 flex items-center gap-2">
              <input type="checkbox" name="featured" id="featured" checked={form.featured} onChange={handleChange} className="w-4 h-4 rounded text-sky-500" />
              <label htmlFor="featured" className="text-sm font-medium text-gray-700 dark:text-gray-300">Featured product</label>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saveMutation.isPending} className="btn-primary flex-1 justify-center">
              {saveMutation.isPending ? 'Saving...' : editing ? 'Update Product' : 'Create Product'}
            </button>
            <button type="button" onClick={() => setModal(false)} className="btn-outline flex-1 justify-center">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
