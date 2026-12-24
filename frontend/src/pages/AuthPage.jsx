import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import * as authService from '../services/authService'

export default function AuthPage({ isRegister }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const fields = isRegister ? ['name', 'email', 'password'] : ['email', 'password']

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const action = isRegister ? authService.register : authService.login
      const data = await action(form)
      if (data.token) {
        signIn(data)
        navigate('/')
      } else {
        navigate('/login')
      }
    } catch (err) {
      console.log(err.response?.status, err.response?.data, err.message)
const data = err.response?.data
setError(data?.message || data?.error || `${err.response?.status || ''} ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto mt-16 max-w-sm space-y-4 p-6">
      <h1 className="text-2xl font-bold">{isRegister ? 'Register' : 'Login'}</h1>
      {error && <p className="rounded bg-red-100 p-2 text-red-700">{error}</p>}
      {fields.map((field) => (
        <input
          key={field}
          type={field === 'name' ? 'text' : field}
          placeholder={field[0].toUpperCase() + field.slice(1)}
          value={form[field]}
          onChange={(e) => setForm({ ...form, [field]: e.target.value })}
          minLength={field === 'password' ? 6 : undefined}
          required
          className="w-full rounded border p-2"
        />
      ))}
      <button disabled={loading} className="w-full rounded bg-blue-600 p-2 text-white disabled:opacity-50">
        {loading ? 'Please wait...' : 'Submit'}
      </button>
      <Link to={isRegister ? '/login' : '/register'} className="block text-blue-600">
        {isRegister ? 'Have an account? Login' : 'No account? Register'}
      </Link>
    </form>
  )
}