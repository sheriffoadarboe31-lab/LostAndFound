
import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { getStats } from '../services/statsService'

// One number card
const Card = ({ label, value }) => (
    <div className="rounded-xl bg-white p-5 shadow">
        <p className="text-sm text-gray-500">{label}</p>
        <p className="mt-1 text-3xl font-bold text-gray-800">{value}</p>
    </div>
)

export default function AdminDashboardPage() {
    const [stats, setStats] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    // Load the numbers once, when the page opens
    useEffect(() => {
        getStats()
            .then(setStats)
            .catch((err) => setError(err.response?.data?.message || 'Could not load the dashboard'))
            .finally(() => setLoading(false))
    }, [])

    if (loading) {
        return (
            <div className="flex justify-center p-10">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-green-600 border-t-transparent" />
            </div>
        )
    }
    if (error) {
        return <div className="m-4 rounded bg-red-100 p-3 text-red-700">{error}</div>
    }

    // The biggest category is used to scale the bars
    const max = Math.max(...stats.itemsByCategory.map((c) => c.count), 1)

    return (
        <div className="mx-auto max-w-5xl p-4">
            <h1 className="mb-2 text-2xl font-bold">Admin Dashboard</h1>

            <div className="mb-4 flex gap-3">
                <Link to="/admin/claims" className="rounded bg-blue-600 px-4 py-2 text-sm text-white">
                    Review Claims
                </Link>
                <Link to="/admin/categories" className="rounded bg-gray-700 px-4 py-2 text-sm text-white">
                    Manage Categories
                </Link>
            </div>


            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                <Card label="Total items" value={stats.totalItems} />
                <Card label="Lost" value={stats.lostItems} />
                <Card label="Found" value={stats.foundItems} />
                <Card label="Pending claims" value={stats.pendingClaims} />
                <Card label="Open items" value={stats.openItems} />
                <Card label="Returned" value={stats.returnedItems} />
                <Card label="Users" value={stats.totalUsers} />
            </div>

            <div className="mt-6 rounded-xl bg-white p-5 shadow">
                <h2 className="mb-3 font-semibold">Items by category</h2>
                {stats.itemsByCategory.length === 0 && <p className="text-gray-500">No items yet.</p>}
                {stats.itemsByCategory.map((c) => (
                    <div key={c.name} className="mb-2">
                        <div className="flex justify-between text-sm">
                            <span>{c.name}</span>
                            <span>{c.count}</span>
                        </div>
                        <div className="h-2 rounded bg-gray-200">
                            <div className="h-2 rounded bg-green-600" style={{ width: `${(c.count / max) * 100}%` }} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}