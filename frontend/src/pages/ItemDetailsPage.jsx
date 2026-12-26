import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getItem } from '../services/itemService'
import { createClaim } from '../services/claimService'

export default function ItemDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [item, setItem] = useState(null)
  const [message, setMessage] = useState('')
  const [proof, setProof] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getItem(id)
      .then((data) => setItem(data.item || data.data || data))
      .catch((err) => setError(err.response?.data?.message || err.message))
  }, [id])

  const handleClaim = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      await createClaim({ itemId: id, message, proof })
      navigate('/my-claims')
    } catch (err) {
      setError(err.response?.data?.message || err.message)
    } finally {
      setSaving(false)
    }
  }

  if (!item) return <p className="p-4">{error || 'Loading...'}</p>

  return (
    <main className="mx-auto max-w-xl space-y-3 p-4">
      {item.imageUrl && <img src={item.imageUrl} alt={item.title} className="w-full rounded" />}
      <h1 className="text-2xl font-bold">{item.title}</h1>
      <p>{item.description}</p>
      <p className="text-gray-600">{item.type} · {item.location} · {item.date?.slice(0, 10)}</p>
      <p>Status: {item.status}</p>
      {error && <p className="rounded bg-red-100 p-2 text-red-700">{error}</p>}

      {item.status === 'open' && (
        <form onSubmit={handleClaim} className="space-y-3 border-t pt-3">
          <h2 className="font-bold">Claim this item</h2>
          <textarea value={message} onChange={(e) => setMessage(e.target.value)} minLength={10} required
            placeholder="Why is it yours? (colour, lock screen, serial number...)" className="w-full rounded border p-2" />
          <input value={proof} onChange={(e) => setProof(e.target.value)}
            placeholder="Extra proof (optional)" className="w-full rounded border p-2" />
          <button disabled={saving} className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50">
            {saving ? 'Sending...' : 'Send claim'}
          </button>
        </form>
      )}
    </main>
  )
}
