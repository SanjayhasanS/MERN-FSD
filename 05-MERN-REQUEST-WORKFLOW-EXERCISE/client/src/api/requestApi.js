import axiosClient from './axiosClient'

export const createDraft = async (data) => {
  const response = await axiosClient.post('/requests', data)
  return response.data
}

export const getMyRequests = async () => {
  const response = await axiosClient.get('/requests/my')
  return response.data
}

export const getAllRequests = async () => {
  const response = await axiosClient.get('/requests')
  return response.data
}

export const getRequest = async (id) => {
  const response = await axiosClient.get(`/requests/${id}`)
  return response.data
}

export const updateDraft = async (id, data) => {
  const response = await axiosClient.patch(`/requests/${id}`, data)
  return response.data
}

export const submitRequest = async (id) => {
  const response = await axiosClient.patch(`/requests/${id}/submit`)
  return response.data
}

export const discardDraft = async (id) => {
  const response = await axiosClient.delete(`/requests/${id}`)
  return response.data
}

export const cancelRequest = async (id) => {
  const response = await axiosClient.patch(`/requests/${id}/cancel`)
  return response.data
}

export const decideRequest = async (id, payload) => {
  const response = await axiosClient.patch(`/requests/${id}/status`, payload)
  return response.data
}