import api from './api'

export const getItems = (params) => api.get('/items', { params }).then((r) => r.data)
export const getCategories = () => api.get('/categories').then((r) => r.data)
