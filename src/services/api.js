import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

// Request interceptor
api.interceptors.request.use(async (config) => {
  const method = config.method?.toLowerCase()

  const requiresCSRF = [
    'post',
    'put',
    'patch',
    'delete',
  ].includes(method)

  // Attach CSRF token to authenticated requests
  if (requiresCSRF && config.url !== '/method/login') {
    const response = await api.get(
      '/method/meetflow.api.get_csrf'
    )

    const csrfToken = response.data.message.csrf_token

    if (!csrfToken) {
      throw new Error('Unable to obtain CSRF token')
    }

    config.headers['X-Frappe-CSRF-Token'] = csrfToken
  }

  return config
})

export default api