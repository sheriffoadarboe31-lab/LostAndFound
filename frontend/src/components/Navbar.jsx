import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, signOut } = useAuth()

  return (
    <nav className="flex flex-wrap items-center gap-4 bg-blue-700 p-4 text-white">
      <Link to="/" className="mr-auto text-lg font-bold">Lost &amp; Found</Link>
      {user ? (
        <>
          <Link to="/post">Post Item</Link>
          <Link to="/my-posts">My Posts</Link>
          <Link to="/my-claims">My Claims</Link>
          {user.role === 'admin' && <Link to="/admin">Dashboard</Link>}
          <button onClick={signOut}>Logout</button>
        </>
      ) : (
        <>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </>
      )}
    </nav>
  )
}
