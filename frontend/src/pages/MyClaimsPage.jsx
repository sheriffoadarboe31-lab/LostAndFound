import { useEffect, useState } from 'react'
import { getClaims, deleteClaim, reviewClaim, getClaim } from '../services/claimService'
import { useAuth } from '../context/AuthContext'

export default function MyClaimsPage() {
  const { user } = useAuth()
  const [claims, setClaims] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [details, setDetails] = useState(null)
  const showError = (err) => setError(err.response?.data?.message || err.message)

  useEffect(() => {
    getClaims()
      .then((data) => setClaims(data.claims || data.data || data))
      .catch(showError)
      .finally(() => setLoading(false))
  }, [])

  const viewDetails = async (id) => {
    try {
      setDetails(await getClaim(id))
    } catch (err) {
      showError(err)
    }
  }

  const withdraw = async (id) => {
    if (!window.confirm('Withdraw this claim?')) return
    try {
      await deleteClaim(id)
      setClaims((list) => list.filter((c) => c._id !== id))
    } catch (err) {
      showError(err)
    }
  }

  const review = async (id, status) => {
    try {
      await reviewClaim(id, status)
      const data = await getClaims()
      setClaims(data.claims || data.data || data)
    } catch (err) {
      showError(err)
    }
  }

  return (
    <main className="mx-auto max-w-2xl space-y-3 p-4">
      <h1 className="text-2xl font-bold">{user.role === 'admin' ? 'All claims' : 'My claims'}</h1>
      {error && <p className="rounded bg-red-100 p-2 text-red-700">{error}</p>}
      {loading && <p>Loading...</p>}
      {!loading && !error && claims.length === 0 && <p>No claims yet.</p>}
      {Array.isArray(claims) && claims.map((c) => (
        <article key={c._id} className="rounded border p-4">
          <h2 className="font-bold">{c.item?.title || 'Item removed'}</h2>
          <p>{c.message}</p>
          <p className="text-sm text-gray-600">Status: {c.status}</p>
          <button onClick={() => viewDetails(c._id)} className="text-sm text-blue-600">View details</button>
          {details?._id === c._id && (
            <p className="text-sm">
              {details.item?.location} · {details.item?.description} · Proof: {details.proof || 'none'}
            </p>
          )}
          {user.role === 'admin' && <p className="text-sm">By {c.claimant?.name} ({c.claimant?.email}) · {c.proof}</p>}
          {user.role === 'admin' && c.status === 'pending' && (
            <div className="mt-2 flex gap-4">
              <button onClick={() => review(c._id, 'approved')} className="text-green-700">Approve</button>
              <button onClick={() => review(c._id, 'rejected')} className="text-red-600">Reject</button>
            </div>
          )}
          {user.role !== 'admin' && c.status === 'pending' && (
            <button onClick={() => withdraw(c._id)} className="mt-2 text-red-600">Withdraw</button>
          )}
        </article>
      ))}
    </main>
  )
}
