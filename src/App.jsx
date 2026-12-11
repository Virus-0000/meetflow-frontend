import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import MeetingEntry from './pages/MeetingEntry'
import MeetingHistory from './pages/MeetingHistory'
import Settings from './pages/Settings'

import ProtectedRoute from './components/ProtectedRoute'
import { useAuth } from './context/AuthContext'

function AppRoutes() {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50
        flex items-center justify-center">

        <p className="text-neutral-500 text-sm">
          Loading MeetFlow...
        </p>

      </div>
    )
  }

  return (
    <Routes>

      {/* Root redirect */}
      <Route
        path="/"
        element={
          <Navigate
            to={isAuthenticated ? '/dashboard' : '/login'}
            replace
          />
        }
      />

      {/* Public routes */}
      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/register"
        element={
          isAuthenticated
            ? <Navigate to="/dashboard" replace />
            : <Register />
        }
      />

      {/* Protected routes */}
      <Route element={<ProtectedRoute />}>

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        <Route
          path="/meeting/:meetingCode"
          element={<MeetingEntry />}
        />

        <Route
          path="/history"
          element={<MeetingHistory />}
        />

        <Route
          path="/settings"
          element={<Settings />}
        />

      </Route>

      {/* Unknown routes */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}

export default App