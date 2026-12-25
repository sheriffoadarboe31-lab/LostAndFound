import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createItem, getCategories } from '../services/itemService'

const empty = { title: '', description: '', type: 'found', category: '', location: '', date: '', imageUrl: '' }

export default function PostItemPage() {
  const [form, setForm] = useState(empty)
  const [categories, setCategories] = useState([])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const navigate = useNavigate()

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

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      await createItem({ ...form, date: form.date || undefined })
      alert('Item posted')
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-md space-y-3 p-4">
      <h1 className="text-2xl font-bold">Post an item</h1>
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
      <button disabled={saving} className="w-full rounded bg-blue-600 p-2 text-white disabled:opacity-50">
        {saving ? 'Posting...' : 'Post item'}
      </button>
    </form>
  )
}
