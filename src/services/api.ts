import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('gmail-access-token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('gmail-access-token')
      window.location.href = '/'
    }
    return Promise.reject(error)
  }
)

export const gmailAPI = {
  // Get Google OAuth URL
  getAuthUrl: async () => {
    const response = await api.get('/auth/google')
    return response.data
  },

  // Handle OAuth callback
  handleCallback: async (code: string) => {
    const response = await api.post('/auth/google/callback', { code })
    return response.data
  },

  // Organize emails
  organizeEmails: async (userProfile: any, accessToken: string) => {
    const response = await api.post('/emails/organize', {
      userProfile,
      accessToken
    })
    return response.data
  },

  // Get emails
  getEmails: async (accessToken: string) => {
    const response = await api.get(`/emails?accessToken=${accessToken}`)
    return response.data
  },

  // Send daily summary
  sendSummary: async (userProfile: any, summary: any, accessToken: string) => {
    const response = await api.post('/summary/send', {
      userProfile,
      summary,
      accessToken
    })
    return response.data
  }
}

export default api
