import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Edit, Trash2, Tag } from 'lucide-react'
import { getCategories, createCategory, updateCategory, deleteCategory } from '../../lib/api'
import Modal from '../../components/ui/Modal'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

const EMPTY = { name: '', description: '', image_url: '' }

export default function AdminCategories() {
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({ queryKey: ['categories'], queryFn: getCategories })

  const saveMutation = useMutation({
    mutationFn: (f) => editing ? updateCategory(editing.id, f) : createCategory(f),
    onSuccess: () => { toast.success(editing ? 'Category updated' : 'Category created'); qc.invalidateQueries(['categories']); setModal(false) },
    onError: () => toast.error('Failed to save category'),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteCategory,
    onSuccess: () => { toast.success('Category deleted'); qc.invalidateQueries(['categories']) },
    onError: () => toast.error('Cannot delete — category may have products'),
  })

  const openCreate = () => { setEditing(null); setForm(EMPTY); setModal(true) }
  const openEdit = (c) => { setEditing(c); setForm(c); setModal(true) }
  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  const handleSubmit = e => { e.preventDefault(); saveMutation.mutate(form) }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Categories</h1>
        <button onClick={openCreate} className="btn-primary text-sm"><Plus size={16} /> Add Category</button>
      </div>

      {isLoading ? <LoadingSpinner /> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.data?.map(cat => (
            <div key={cat.id} className="card p-5 flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-sky-50 dark:bg-sky-900/20 flex items-center justify-center shrink-0 overflow-hidden">
                {cat.image_url
                  ? <img src={cat.image_url} alt={cat.name} className="w-full h-full object-cover rounded-xl" />
                  : <Tag size={20} className="text-sky-500" />
                }
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 dark:text-white">{cat.name}</p>
                {cat.description && <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mt-0.5">{cat.description}</p>}
              </div>
              <div className="flex gap-1 shrink-0">
                <button onClick={() => openEdit(cat)} className="p-1.5 text-sky-500 hover:bg-sky-50 dark:hover:bg-sky-900/20 rounded-lg"><Edit size={14} /></button>
                <button onClick={() => { if (confirm('Delete this category?')) deleteMutation.mutate(cat.id) }} className="p-1.5 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
          {!data?.data?.length && (
            <div className="col-span-full text-center py-16 text-gray-400">No categories yet</div>
          )}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Category' : 'Add Category'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Category Name *</label>
            <input name="name" value={form.name} onChange={handleChange} required className="input" />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea name="description" value={form.description || ''} onChange={handleChange} rows={3} className="input resize-none" />
          </div>
          <div>
            <label className="label">Image URL</label>
            <input name="image_url" value={form.image_url || ''} onChange={handleChange} className="input" placeholder="https://..." />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saveMutation.isPending} className="btn-primary flex-1 justify-center">
              {saveMutation.isPending ? 'Saving...' : editing ? 'Update' : 'Create'}
            </button>
            <button type="button" onClick={() => setModal(false)} className="btn-outline flex-1 justify-center">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
