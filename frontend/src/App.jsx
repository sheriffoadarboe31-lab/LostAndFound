import { Routes, Route } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import Navbar from './components/Navbar'
import AuthPage from './pages/AuthPage'
import ItemsPage from './pages/ItemsPage'
import ManageItemsPage from './pages/ManageItemsPage'
import AdminPage from './pages/AdminPage'
import PostItemPage from './pages/PostItemPage'
import ItemDetailsPage from './pages/ItemDetailsPage'
import MyClaimsPage from './pages/MyClaimsPage'

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/login" element={<AuthPage key="login" />} />
        <Route path="/register" element={<AuthPage key="register" isRegister />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<ItemsPage />} />
          <Route path="/post" element={<PostItemPage key="new" />} />
          <Route path="/edit/:id" element={<PostItemPage key="edit" />} />
          <Route path="/items/:id" element={<ItemDetailsPage />} />
          <Route path="/my-posts" element={<ManageItemsPage key="mine" />} />
          <Route path="/my-claims" element={<MyClaimsPage />} />
        </Route>

        <Route element={<ProtectedRoute role="admin" />}>
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/admin/claims" element={<MyClaimsPage />} />
          <Route path="/admin/items" element={<ManageItemsPage key="all" all />} />
        </Route>
      </Routes>
    </>
  )
}
