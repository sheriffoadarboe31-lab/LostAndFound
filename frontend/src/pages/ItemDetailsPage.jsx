import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../services/api'
import { createClaim } from '../services/claimService'

export default function ItemDetailsPage() {
    const { id } = useParams() // item id from the address
    const [item, setItem] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [form, setForm] = useState({ message: '', proof: '' })
    const [sending, setSending] = useState(false)
    const [success, setSuccess] = useState('')

    // Load this one item
    useEffect(() => {
        api
            .get(`/items/${id}`)
            .then((r) => setItem(r.data))
            .catch((err) => setError(err.response?.data?.message || 'Could not load the item'))
            .finally(() => setLoading(false))
    }, [id])

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

    // Send the claim to the backend
    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setSuccess('')
        if (form.message.trim().length < 10) {
            return setError('Please describe why this is yours (at least 10 characters)')
        }
        setSending(true)
        try {
            await createClaim({ itemId: id, message: form.message, proof: form.proof })
            setSuccess('Claim sent! The admin will review it. You can follow it under My Claims.')
            setForm({ message: '', proof: '' })
        } catch (err) {
            setError(err.response?.data?.message || 'Could not send the claim')
        } finally {
            setSending(false)
        }
    }

    if (loading) {
        return (
            <div className="flex justify-center p-10">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-green-600 border-t-transparent" />
            </div>
        )
    }
    if (!item) {
        return <div className="m-4 rounded bg-red-100 p-3 text-red-700">{error || 'Item not found'}</div>
    }

    return (
        <div className="mx-auto max-w-2xl p-4">
            <Link to="/" className="text-sm text-blue-600 hover:underline">← Back to items</Link>

            <div className="mt-3 rounded-xl bg-white p-5 shadow">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold">{item.title}</h1>
                    <span className="rounded bg-gray-100 px-2 py-1 text-xs">{item.status}</span>
                </div>
                <p className="mt-1 text-sm text-gray-500">
                    {item.type} · {item.location}
                    {item.category?.name ? ` · ${item.category.name}` : ''}
                </p>
                {item.description && <p className="mt-3 text-gray-700">{item.description}</p>}
                <p className="mt-3 text-sm text-gray-500">Posted by {item.postedBy?.name || 'a student'}</p>
            </div>

            {error && <div className="mt-3 rounded bg-red-100 p-3 text-red-700">{error}</div>}
            {success && <div className="mt-3 rounded bg-green-100 p-3 text-green-800">{success}</div>}

            {/* Claim form: only while the item is still open */}
            {item.status === 'open' ? (
                <form onSubmit={handleSubmit} className="mt-4 rounded-xl bg-white p-5 shadow">
                    <h2 className="mb-2 font-semibold">Is this yours? Make a claim</h2>
                    <textarea
                        name="message"
                        value={form.message}
                        onChange={handleChange}
                        placeholder="Describe the item and why it belongs to you"
                        className="mb-2 w-full rounded border p-2"
                        rows={3}
                    />
                    <input
                        name="proof"
                        value={form.proof}
                        onChange={handleChange}
                        placeholder="Proof (optional), e.g. serial number, photo link"
                        className="mb-3 w-full rounded border p-2"
                    />
                    <button
                        type="submit"
                        disabled={sending}
                        className="rounded bg-blue-600 px-4 py-2 text-sm text-white disabled:opacity-50"
                    >
                        {sending ? 'Sending...' : 'Send claim'}
                    </button>
                </form>
            ) : (
                <p className="mt-4 text-gray-500">This item has already been returned.</p>
            )}
        </div>
    )
}