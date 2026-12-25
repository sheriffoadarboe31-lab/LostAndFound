import { useEffect, useState } from 'react'
import { getCategories, createCategory, updateCategory, deleteCategory } from '../services/categoryService'

export default function AdminCategoriesPage() {
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [form, setForm] = useState({ name: '', description: '' })
    const [editingId, setEditingId] = useState(null) // null = adding, id = editing

    const load = () =>
        getCategories()
            .then(setCategories)
            .catch((err) => setError(err.response?.data?.message || 'Could not load categories'))
            .finally(() => setLoading(false))

    useEffect(() => {
        load()
    }, [])

    // Update the form as the admin types
    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

    // Create a new category or save changes to an existing one
    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        if (!form.name.trim()) return setError('Name is required')
        try {
            if (editingId) await updateCategory(editingId, form)
            else await createCategory(form)
            setForm({ name: '', description: '' })
            setEditingId(null)
            await load()
        } catch (err) {
            setError(err.response?.data?.message || 'Could not save the category')
        }
    }

    // Put a category into the form so it can be edited
    const startEdit = (c) => {
        setEditingId(c._id)
        setForm({ name: c.name, description: c.description || '' })
    }

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this category?')) return
        setError('')
        try {
            await deleteCategory(id)
            await load()
        } catch (err) {
            setError(err.response?.data?.message || 'Could not delete the category')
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
            <h1 className="mb-4 text-2xl font-bold">Manage Categories</h1>

            {error && <div className="mb-3 rounded bg-red-100 p-3 text-red-700">{error}</div>}

            {/* Add / edit form */}
            <form onSubmit={handleSubmit} className="mb-6 rounded-xl bg-white p-4 shadow">
                <h2 className="mb-2 font-semibold">{editingId ? 'Edit category' : 'Add category'}</h2>
                <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Name"
                    className="mb-2 w-full rounded border p-2"
                />
                <input
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Description (optional)"
                    className="mb-2 w-full rounded border p-2"
                />
                <div className="flex gap-2">
                    <button type="submit" className="rounded bg-blue-600 px-4 py-2 text-sm text-white">
                        {editingId ? 'Save changes' : 'Add'}
                    </button>
                    {editingId && (
                        <button
                            type="button"
                            onClick={() => {
                                setEditingId(null)
                                setForm({ name: '', description: '' })
                            }}
                            className="rounded bg-gray-200 px-4 py-2 text-sm"
                        >
                            Cancel
                        </button>
                    )}
                </div>
            </form>

            {/* List */}
            {categories.length === 0 && <p className="text-gray-500">No categories yet.</p>}
            {categories.map((c) => (
                <div key={c._id} className="mb-2 flex items-center justify-between rounded-xl bg-white p-4 shadow">
                    <div>
                        <p className="font-medium">{c.name}</p>
                        {c.description && <p className="text-sm text-gray-500">{c.description}</p>}
                    </div>
                    <div className="flex gap-3 text-sm">
                        <button onClick={() => startEdit(c)} className="text-blue-600 hover:underline">
                            Edit
                        </button>
                        <button onClick={() => handleDelete(c._id)} className="text-red-600 hover:underline">
                            Delete
                        </button>
                    </div>
                </div>
            ))}
        </div>
    )
}