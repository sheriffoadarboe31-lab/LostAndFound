import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getItems, getCategories } from '../services/itemService'

export default function ItemsPage() {
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getCategories()
      .then((data) => setCategories(data.categories || data.data || data))
      .catch(() => setError('Could not load categories'))
  }, [])

  useEffect(() => {
    let ignore = false
    setLoading(true)
    getItems({ search: search || undefined, category: category || undefined, page })
      .then((data) => {
        if (ignore) return
        setItems(data.items || data.data || data)
        setPages(data.pages || data.totalPages || 1)
        setError('')
      })
      .catch((err) => !ignore && setError(err.response?.data?.message || err.message))
      .finally(() => !ignore && setLoading(false))
    return () => { ignore = true }
  }, [search, category, page])

  return (
    <main className="mx-auto max-w-5xl p-4">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          placeholder="Search items..."
          className="flex-1 rounded border p-2"
        />
        <select
          value={category}
          onChange={(e) => { setCategory(e.target.value); setPage(1) }}
          className="rounded border p-2"
        >
          <option value="">All categories</option>
          {Array.isArray(categories) && categories.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
      </div>

      {error && <p className="mb-4 rounded bg-red-100 p-2 text-red-700">{error}</p>}
      {loading && <p>Loading...</p>}
      {!loading && !error && items.length === 0 && <p>No items found.</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {!loading && Array.isArray(items) && items.map((item) => (
          <Link to={`/items/${item._id}`} key={item._id} className="rounded border p-4 shadow-sm hover:bg-gray-50">
            {item.imageUrl && (
              <img src={item.imageUrl} alt={item.title} className="mb-2 h-40 w-full rounded object-cover" />
            )}
            <h2 className="font-bold">{item.title}</h2>
            <p className="text-sm text-gray-600">{item.type} · {item.location}</p>
            <p className="text-sm">{item.status}</p>
          </Link>
        ))}
      </div>

      {pages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4">
          <button disabled={page === 1} onClick={() => setPage(page - 1)} className="disabled:opacity-40">Previous</button>
          <span>{page} / {pages}</span>
          <button disabled={page >= pages} onClick={() => setPage(page + 1)} className="disabled:opacity-40">Next</button>
        </div>
      )}
    </main>
  )
}
