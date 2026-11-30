import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: {
  Accept: 'application/json',
  'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type']
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const path = error.config?.url ?? ''
    const status = error.response?.status
    const deactivated =
      status === 403 &&
      typeof error.response?.data?.message === 'string' &&
      error.response.data.message.toLowerCase().includes('deactivated')

    if (status === 401 || deactivated) {
      if (
        !path.includes('/login') &&
        !path.includes('/register') &&
        !path.includes('/forgot-password') &&
        !path.includes('/reset-password')
      ) {
        localStorage.removeItem('auth_token')
        window.dispatchEvent(new CustomEvent('auth:session-expired'))
      }
    }
    return Promise.reject(error)
  },
)

export default api