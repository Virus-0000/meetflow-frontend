import api from './api'

// Login user
export const login = async (email, password) => {
  const response = await api.post('/method/login', {
    usr: email,
    pwd: password,
  })

  return response.data
}

// Get currently logged-in user
export const getLoggedUser = async () => {
  const response = await api.get(
    '/method/frappe.auth.get_logged_user'
  )

  return response.data.message
}

// Logout user
export const logout = async () => {
  const response = await api.post('/method/logout')

  return response.data
}