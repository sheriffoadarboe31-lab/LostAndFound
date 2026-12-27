import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { createItem, updateItem, getItem, getCategories } from '../services/itemService'


const empty = { title: '', description: '', type: 'found', category: '', location: '', date: '', imageUrl: '' }

export default function PostItemPage() {
  const [form, setForm] = useState(empty)
  const [categories, setCategories] = useState([])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const navigate = useNavigate()
  const { id } = useParams()
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    if (!id) return
    getItem(id)
      .then((data) => {
        const item = data.item || data.data || data
        setForm(Object.fromEntries(Object.keys(empty).map((k) => [k,
          k === 'category' ? item.category?._id || item.category || ''
          : k === 'date' ? item.date?.slice(0, 10) || ''
          : item[k] || ''])))
      })
      .catch((err) => setError(err.response?.data?.message || err.message))
  }, [id])

  useEffect(() => {
    getCategories()
      .then((data) => setCategories(data.categories || data.data || data))
      .catch(() => setError('Could not load categories'))
  }, [])

  const bind = (name) => ({
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
    className: 'w-full rounded border p-2',
  })
  const upload = async (e) => {
  const file = e.target.files[0]
  if (!file) return
  setUploading(true)
  setError('')
  try {
    const body = new FormData()
    body.append('file', file)
    body.append('upload_preset', 'lostandfound')
    const res = await fetch('https://api.cloudinary.com/v1_1/syvntzwu/image/upload', { method: 'POST', body })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error?.message || 'Upload failed')
    setForm((f) => ({ ...f, imageUrl: data.secure_url }))
  } catch (err) {
    setError(err.message)
  } finally {
    setUploading(false)
  }
}

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      const data = { ...form, date: form.date || undefined }
      await (id ? updateItem(id, data) : createItem(data))
      alert('Item saved')
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-md space-y-3 p-4">
      <h1 className="text-2xl font-bold">{id ? 'Edit item' : 'Post an item'}</h1>
      {error && <p className="rounded bg-red-100 p-2 text-red-700">{error}</p>}
      <input {...bind('title')} placeholder="Title" maxLength={100} required />
      <textarea {...bind('description')} placeholder="Description" required />
      <select {...bind('type')}>
        <option value="found">Found</option>
        <option value="lost">Lost</option>
      </select>
      <select {...bind('category')} required>
        <option value="">Choose a category</option>
        {Array.isArray(categories) && categories.map((c) => (
          <option key={c._id} value={c._id}>{c.name}</option>
        ))}
      </select>
      <input {...bind('location')} placeholder="Location" required />
      <input {...bind('date')} type="date" />
      <input {...bind('imageUrl')} type="url" placeholder="Photo link (optional)" />
      <input type="file" accept="image/*" onChange={upload} />
{uploading && <p>Uploading photo...</p>}
{form.imageUrl && <img src={form.imageUrl} alt="Preview" className="h-32 rounded" />}
      <button disabled={saving || uploading} className="w-full rounded bg-blue-600 p-2 text-white disabled:opacity-50">
        {saving ? 'Saving...' : 'Save item'}
      </button>
    </form>
  )
}
