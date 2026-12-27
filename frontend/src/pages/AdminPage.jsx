import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getStats, getCategories, saveCategory, deleteCategory, getCategory } from '../services/itemService'

export default function AdminPage() {
  const [stats, setStats] = useState({})
  const [categories, setCategories] = useState([])
  const [name, setName] = useState('')
  const [editId, setEditId] = useState(null)
  const [error, setError] = useState('')
  const showError = (err) => setError(err.response?.data?.message || err.message)

  const loadCategories = () =>
    getCategories().then((d) => setCategories(d.categories || d.data || d)).catch(showError)

  useEffect(() => {
    getStats().then((d) => setStats(d.stats || d.data || d)).catch(showError)
    loadCategories()
  }, [])

  const startEdit = async (id) => {
    try {
      const category = await getCategory(id)
      setName(category.name)
      setEditId(id)
    } catch (err) {
      showError(err)
    }
  }

  const run = async (action) => {
    setError('')
    try {
      await action()
      setName('')
      setEditId(null)
      await loadCategories()
    } catch (err) {
      showError(err)
    }
  }

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-4">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      {error && <p className="rounded bg-red-100 p-2 text-red-700">{error}</p>}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Object.entries(stats).filter(([, v]) => typeof v === 'number').map(([k, v]) => (
          <div key={k} className="rounded border p-3 text-center">
            <p className="text-2xl font-bold">{v}</p>
            <p className="text-sm capitalize">{k.replace(/([A-Z])/g, ' $1')}</p>
          </div>
        ))}
      </div>
      <div className="flex gap-4 text-blue-600">
        <Link to="/admin/claims">Review claims</Link>
        <Link to="/admin/items">Manage items</Link>
      </div>

      <h2 className="font-bold">Categories</h2>
      <form onSubmit={(e) => { e.preventDefault(); run(() => saveCategory({ name }, editId)) }} className="flex gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} required placeholder="Category name" className="flex-1 rounded border p-2" />
        <button className="rounded bg-blue-600 px-4 text-white">{editId ? 'Update' : 'Add'}</button>
      </form>
      {Array.isArray(categories) && categories.map((c) => (
        <div key={c._id} className="flex gap-3 rounded border p-2">
          <span className="mr-auto">{c.name}</span>
          <button onClick={() => startEdit(c._id)} className="text-blue-600">Edit</button>
          <button onClick={() => window.confirm('Delete?') && run(() => deleteCategory(c._id))} className="text-red-600">Delete</button>
        </div>
      ))}
    </main>
  )
}
