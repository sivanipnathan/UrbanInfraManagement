import axios from 'axios'

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000',
})

export const validateUser = async (username, password) => {
  const response = await api.post('/users/validate', null, {
    params: { username, password },
  })
  return response.data
}

export const getAllUsers = async () => {
  const response = await api.get('/users/')
  return response.data
}

export const createUser = async ({ username, password, department, role }) => {
  const response = await api.post('/users/', null, {
    params: { username, password, department, role },
  })
  return response.data
}

export const updateUser = async (id, { username, password, department, role }) => {
  const params = {}
  if (username !== undefined) params.username = username
  if (password !== undefined && password !== '') params.password = password
  if (department !== undefined) params.department = department
  if (role !== undefined) params.role = role
  const response = await api.put(`/users/${id}`, null, { params })
  return response.data
}

export const deleteUser = async (id) => {
  const response = await api.delete(`/users/${id}`)
  return response.data
}

/* ── Asset API ── */

export const getAllAssets = async () => {
  const response = await api.get('/assets/')
  return response.data
}

export const getAssetsByDepartment = async (department) => {
  const response = await api.get(`/assets/department/${encodeURIComponent(department)}`)
  return response.data
}

export const createAsset = async (assetData) => {
  const response = await api.post('/assets/', assetData)
  return response.data
}

export const updateAsset = async (id, assetData) => {
  const response = await api.put(`/assets/${id}`, assetData)
  return response.data
}

export const patchAsset = async (id, { status, description }) => {
  const response = await api.patch(`/assets/${id}`, { status, description })
  return response.data
}

export const deleteAsset = async (id) => {
  const response = await api.delete(`/assets/${id}`)
  return response.data
}

export default api
