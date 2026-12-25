import { useEffect, useState } from 'react'
import { getClaims, reviewClaim } from '../services/claimService'

// Colour for each claim status
const badge = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
}

export default function AdminClaimsPage() {
    const [claims, setClaims] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [filter, setFilter] = useState('pending') // which status to show

    // Admin gets every claim from the API
    const load = () =>
        getClaims()
            .then(setClaims)
            .catch((err) => setError(err.response?.data?.message || 'Could not load claims'))
            .finally(() => setLoading(false))

    useEffect(() => {
        load()
    }, [])

    // Approve or reject, then reload (approving also rejects the other claims on that item)
    const handleReview = async (id, status) => {
        setError('')
        try {
            await reviewClaim(id, status)
            await load()
        } catch (err) {
            setError(err.response?.data?.message || 'Could not update the claim')
        }
    }

    if (loading) {
        return (
            <div className="flex justify-center p-10">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-green-600 border-t-transparent" />
            </div>
        )
    }

    const shown = filter === 'all' ? claims : claims.filter((c) => c.status === filter)

    return (
        <div className="mx-auto max-w-3xl p-4">
            <h1 className="mb-4 text-2xl font-bold">Review Claims</h1>

            {/* Filter buttons */}
            <div className="mb-4 flex gap-2">
                {['pending', 'approved', 'rejected', 'all'].map((s) => (
                    <button
                        key={s}
                        onClick={() => setFilter(s)}
                        className={`rounded px-3 py-1 text-sm capitalize ${filter === s ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
                    >
                        {s}
                    </button>
                ))}
            </div>

            {error && <div className="mb-3 rounded bg-red-100 p-3 text-red-700">{error}</div>}
            {shown.length === 0 && <p className="text-gray-500">No {filter} claims.</p>}

            {shown.map((c) => (
                <div key={c._id} className="mb-3 rounded-xl bg-white p-4 shadow">
                    <div className="flex items-center justify-between">
                        <h2 className="font-semibold">{c.item?.title || 'Item'}</h2>
                        <span className={`rounded px-2 py-1 text-xs font-medium ${badge[c.status]}`}>{c.status}</span>
                    </div>
                    <p className="text-sm text-gray-500">Claimed by {c.claimant?.name || 'a student'}</p>
                    <p className="mt-2 text-sm text-gray-700">{c.message}</p>
                    {c.proof && <p className="mt-1 text-sm text-gray-500">Proof: {c.proof}</p>}

                    {c.status === 'pending' && (
                        <div className="mt-3 flex gap-2">
                            <button onClick={() => handleReview(c._id, 'approved')} className="rounded bg-green-600 px-3 py-1 text-sm text-white">
                                Approve
                            </button>
                            <button onClick={() => handleReview(c._id, 'rejected')} className="rounded bg-red-600 px-3 py-1 text-sm text-white">
                                Reject
                            </button>
                        </div>
                    )}
                </div>
            ))}
        </div>
    )
}