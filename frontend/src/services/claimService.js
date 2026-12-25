import api from './api'

export const createClaim = (data) => api.post('/claims', data).then((r) => r.data)
export const getClaims = (params) => api.get('/claims', { params }).then((r) => r.data)
export const getClaim = (id) => api.get(`/claims/${id}`).then((r) => r.data)
export const reviewClaim = (id, status) => api.put(`/claims/${id}`, { status }).then((r) => r.data)
export const deleteClaim = (id) => api.delete(`/claims/${id}`).then((r) => r.data)