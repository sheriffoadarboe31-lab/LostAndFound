import { useEffect, useState } from 'react'
import { getClaims, deleteClaim } from '../services/claimService'

// Colour for each claim status
const badge = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
}

export default function MyClaimsPage() {
    const [claims, setClaims] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    // Load this student's claims when the page opens
    useEffect(() => {
        getClaims()
            .then(setClaims)
            .catch((err) => setError(err.response?.data?.message || 'Could not load your claims'))
            .finally(() => setLoading(false))
    }, [])

    // Remove a claim, then take it out of the list on screen
    const handleDelete = async (id) => {
        if (!window.confirm('Delete this claim?')) return
        try {
            await deleteClaim(id)
            setClaims((list) => list.filter((c) => c._id !== id))
        } catch (err) {
            setError(err.response?.data?.message || 'Could not delete the claim')
        }
    }

    if (loading) {
        return (
            <div className="flex justify-center p-10">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-green-600 border-t-transparent" />
            </div>
        )
    }

    return (
        <div className="mx-auto max-w-3xl p-4">
            <h1 className="mb-4 text-2xl font-bold">My Claims</h1>

            {error && <div className="mb-3 rounded bg-red-100 p-3 text-red-700">{error}</div>}
            {claims.length === 0 && !error && <p className="text-gray-500">You have not made any claims yet.</p>}

            {claims.map((c) => (
                <div key={c._id} className="mb-3 rounded-xl bg-white p-4 shadow">
                    <div className="flex items-center justify-between">
                        <h2 className="font-semibold">{c.item?.title || 'Item'}</h2>
                        <span className={`rounded px-2 py-1 text-xs font-medium ${badge[c.status]}`}>{c.status}</span>
                    </div>
                    <p className="mt-2 text-sm text-gray-700">{c.message}</p>
                    {c.proof && <p className="mt-1 text-sm text-gray-500">Proof: {c.proof}</p>}
                    {c.status === 'pending' && (
                        <button onClick={() => handleDelete(c._id)} className="mt-3 text-sm text-red-600 hover:underline">
                            Delete claim
                        </button>
                    )}
                </div>
            ))}
        </div>
    )
}