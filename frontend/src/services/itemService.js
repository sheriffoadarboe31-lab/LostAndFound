import api from './api'

export const getItems = (params) => api.get('/items', { params }).then((r) => r.data)
export const getCategories = () => api.get('/categories').then((r) => r.data)
export const createItem = (data) => api.post('/items', data).then((r) => r.data)
export const getItem = (id) => api.get(`/items/${id}`).then((r) => r.data)
export const updateItem = (id, data) => api.put(`/items/${id}`, data).then((r) => r.data)
export const deleteItem = (id) => api.delete(`/items/${id}`).then((r) => r.data)
export const saveCategory = (data, id) => (id ? api.put(`/categories/${id}`, data) : api.post('/categories', data))
export const deleteCategory = (id) => api.delete(`/categories/${id}`)
export const getStats = () => api.get('/stats').then((r) => r.data)

export const getCategory = (id) => api.get(`/categories/${id}`).then((r) => r.data)
