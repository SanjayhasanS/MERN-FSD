import axios from 'axios'

const axiosClient = axios.create({
  baseURL: '/api',
})

let onUnauthorized = null

export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler
}

const SKIP_URLS = ['/auth/login', '/auth/register', '/auth/logout']

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const url = error.config?.url || ''
    const isAuthCall = SKIP_URLS.some((path) => url.includes(path))
    const isSilent = error.config?.skipAuthHandler === true

    if (status === 401 && !isAuthCall && !isSilent && onUnauthorized) {
      onUnauthorized()
    }

    return Promise.reject(error)
  },
)

export const getApiError = (error) => {
  if (!error.response) {
    return { status: null, message: 'Cannot reach the server. Please try again.', errors: [] }
  }

  const data = error.response.data
  return {
    status: error.response.status,
    message: data?.message || 'Something went wrong. Please try again.',
    errors: Array.isArray(data?.errors) ? data.errors : [],
  }
}

export default axiosClient
