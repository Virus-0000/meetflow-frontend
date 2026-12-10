import api from './api'

// Get logged-in user's profile
export const getUserProfile = async () => {
  const response = await api.get(
    '/method/meetflow.api.get_user_profile'
  )

  return response.data.message
}

// Update logged-in user's profile
export const updateUserProfile = async (
  firstName,
  lastName = ''
) => {
  const response = await api.post(
    '/method/meetflow.api.update_user_profile',
    {
      first_name: firstName,
      last_name: lastName,
    }
  )

  return response.data.message
}