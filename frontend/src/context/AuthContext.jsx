import { createContext, useContext, useEffect, useState } from 'react'
import { getMe } from '../services/authService'

const AuthContext = createContext()
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user')))

  // Check the saved login with the server when the app opens
  useEffect(() => {
    if (!localStorage.getItem('token')) return
    getMe()
      .then(({ user }) => {
        localStorage.setItem('user', JSON.stringify(user))
        setUser(user)
      })
      .catch((err) => {
        if (err.response?.status === 401) {
          localStorage.clear()
          setUser(null)
        }
      })
  }, [])

  const signIn = ({ token, user }) => {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))
    setUser(user)
  }

  const signOut = () => {
    localStorage.clear()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}