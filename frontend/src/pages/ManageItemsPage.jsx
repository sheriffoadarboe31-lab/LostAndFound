import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getItems, deleteItem } from '../services/itemService'
import { useAuth } from '../context/AuthContext'

export default function ManageItemsPage({ all }) {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const showError = (err) => setError(err.response?.data?.message || err.message)
  const myId = user._id || user.id

  useEffect(() => {
    getItems({ limit: 100 })
      .then((data) => {
        const list = data.items || data.data || data
        setItems(all ? list : list.filter((i) => (i.postedBy?._id || i.postedBy) === myId))
      })
      .catch(showError)
      .finally(() => setLoading(false))
  }, [all, myId])

  const remove = async (id) => {
    if (!window.confirm('Delete this item?')) return
    try {
      await deleteItem(id)
      setItems((list) => list.filter((i) => i._id !== id))
    } catch (err) {
      showError(err)
    }
  }

  return (
    <main className="mx-auto max-w-2xl space-y-3 p-4">
      <h1 className="text-2xl font-bold">{all ? 'Manage items' : 'My posts'}</h1>
      {error && <p className="rounded bg-red-100 p-2 text-red-700">{error}</p>}
      {loading && <p>Loading...</p>}
      {!loading && items.length === 0 && <p>No items.</p>}
      {items.map((i) => (
        <div key={i._id} className="flex items-center gap-3 rounded border p-3">
          <Link to={`/items/${i._id}`} className="mr-auto font-bold">{i.title} ({i.status})</Link>
          <Link to={`/edit/${i._id}`} className="text-blue-600">Edit</Link>
          <button onClick={() => remove(i._id)} className="text-red-600">Delete</button>
        </div>
      ))}
    </main>
  )
}
