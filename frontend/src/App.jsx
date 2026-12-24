import { Routes, Route } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import AuthPage from './pages/AuthPage'


const Page = ({ title }) => <h1 className="p-6 text-2xl font-bold">{title}</h1>

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Page title="Items" />} />
     <Route path="/login" element={<AuthPage key="login" />} />
<Route path="/register" element={<AuthPage key="register" isRegister />} />


      <Route element={<ProtectedRoute />}>
        <Route path="/my-posts" element={<Page title="My Posts" />} />
        <Route path="/my-claims" element={<Page title="My Claims" />} />
      </Route>

      <Route element={<ProtectedRoute role="admin" />}>
        <Route path="/admin" element={<Page title="Dashboard" />} />
      </Route>

     
    </Routes>
  )
}