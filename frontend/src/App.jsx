
import AdminClaimsPage from './pages/AdminClaimsPage'
import { Routes, Route } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import AdminCategoriesPage from './pages/AdminCategoriesPage'
import Navbar from './components/Navbar'
import AuthPage from './pages/AuthPage'
import ItemsPage from './pages/ItemsPage'
import PostItemPage from './pages/PostItemPage'
import AdminDashboardPage from './pages/AdminDashboardPage'
import MyClaimsPage from './pages/MyClaimsPage'
import ItemDetailsPage from './pages/ItemDetailsPage'

const Page = ({ title }) => <h1 className="p-6 text-2xl font-bold">{title}</h1>

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/login" element={<AuthPage key="login" />} />
        <Route path="/register" element={<AuthPage key="register" isRegister />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<ItemsPage />} />
          <Route path="/items/:id" element={<ItemDetailsPage />} />
          <Route path="/post" element={<PostItemPage />} />
          <Route path="/my-posts" element={<Page title="My Posts" />} />
          <Route path="/my-claims" element={<MyClaimsPage />} />
        </Route>

        <Route element={<ProtectedRoute role="admin" />}>
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/claims" element={<AdminClaimsPage />} />
          <Route path="/admin/categories" element={<AdminCategoriesPage />} />
        </Route>
      </Routes>
    </>
  )
}
