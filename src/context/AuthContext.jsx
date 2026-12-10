import {
  createContext,
  useContext,
  useState,
  useEffect,
} from 'react'

import * as authService from '../services/authService'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Check existing session
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const loggedUser = await authService.getLoggedUser()

        if (loggedUser && loggedUser !== 'Guest') {
          setUser(loggedUser)
        }
      } catch (error) {
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [])

  // Login
  const login = async (email, password) => {
    await authService.login(email, password)

    const loggedUser = await authService.getLoggedUser()

    if (!loggedUser || loggedUser === 'Guest') {
      throw new Error('Unable to verify login session')
    }

    setUser(loggedUser)

    return loggedUser
  }

  // Logout
  const logout = async () => {
    await authService.logout()
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  return useContext(AuthContext)
}