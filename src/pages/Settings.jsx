import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  ArrowLeft,
  Video,
  User,
  Save,
  Lock,
  CheckCircle,
  LoaderCircle,
  ExternalLink,
} from 'lucide-react'

import {
  getUserProfile,
  updateUserProfile,
} from '../services/userService'

function Settings() {
  const navigate = useNavigate()

  const [profile, setProfile] = useState(null)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Fetch user profile
  useEffect(() => {
    let cancelled = false

    const fetchProfile = async () => {
      try {
        const data = await getUserProfile()

        if (!cancelled) {
          setProfile(data)
          setFirstName(data.first_name || '')
          setLastName(data.last_name || '')
        }
      } catch {
        if (!cancelled) {
          setError('Unable to load your profile.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchProfile()

    return () => {
      cancelled = true
    }
  }, [])

  // Save profile
  const handleSave = async (e) => {
    e.preventDefault()

    if (saving) return

    setError('')
    setSuccess('')

    if (!firstName.trim()) {
      setError('First name is required.')
      return
    }

    setSaving(true)

    try {
      const data = await updateUserProfile(
        firstName.trim(),
        lastName.trim()
      )

      setProfile(data)
      setFirstName(data.first_name || '')
      setLastName(data.last_name || '')
      setSuccess('Profile updated successfully.')

    } catch {
      setError('Unable to update your profile.')
    } finally {
      setSaving(false)
    }
  }

  const initials = [
    profile?.first_name?.charAt(0),
    profile?.last_name?.charAt(0),
  ].filter(Boolean).join('').toUpperCase() || 'U'

  const inputClass =
    'w-full border border-neutral-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-neutral-900 disabled:bg-neutral-50 disabled:text-neutral-500'

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">

      {/* Header */}
      <header className="bg-white border-b border-neutral-200">

        <div className="max-w-5xl mx-auto px-5 h-16
          flex items-center justify-between">

          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2
              text-sm text-neutral-500 hover:text-neutral-900"
          >
            <ArrowLeft size={18} />
            Dashboard
          </button>

          <div className="flex items-center gap-2">

            <div className="bg-neutral-900 text-white rounded-lg p-2">
              <Video size={17} />
            </div>

            <span className="font-semibold">
              meetflow.
            </span>

          </div>

        </div>

      </header>

      <main className="max-w-3xl mx-auto px-5 py-8">

        <h1 className="text-3xl font-semibold tracking-tight">
          Settings
        </h1>

        <p className="text-sm text-neutral-500 mt-2 mb-8">
          Manage your personal information and account.
        </p>

        {error && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200
              text-red-600 rounded-xl p-3 mb-4 text-sm"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="flex items-center gap-2
              bg-green-50 border border-green-200
              text-green-700 rounded-xl p-3 mb-4 text-sm"
          >
            <CheckCircle size={17} />
            {success}
          </div>
        )}

        {loading ? (

          <div className="py-20 flex justify-center">

            <LoaderCircle
              size={28}
              className="animate-spin text-neutral-500"
            />

          </div>

        ) : profile && (

          <>
            {/* Profile card */}
            <section className="bg-white border
              border-neutral-200 rounded-2xl p-6 mb-5">

              <div className="flex items-center gap-4 mb-6">

                <div className="w-16 h-16 shrink-0
                  rounded-full bg-neutral-900 text-white
                  flex items-center justify-center
                  text-xl font-semibold">

                  {initials}

                </div>

                <div className="min-w-0">

                  <h2 className="text-lg font-semibold break-words">
                    {profile.full_name}
                  </h2>

                  <p className="text-sm text-neutral-500 mt-1">
                    Personal profile
                  </p>

                </div>

              </div>

              <form
                onSubmit={handleSave}
                className="space-y-5 border-t
                  border-neutral-100 pt-5"
              >

                <div className="grid sm:grid-cols-2 gap-4">

                  <div>
                    <label
                      htmlFor="first-name"
                      className="block text-sm font-medium mb-2"
                    >
                      First name
                    </label>

                    <input
                      id="first-name"
                      value={firstName}
                      onChange={(e) => {
                        setFirstName(e.target.value)
                        setSuccess('')
                      }}
                      required
                      maxLength={139}
                      disabled={saving}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="last-name"
                      className="block text-sm font-medium mb-2"
                    >
                      Last name
                    </label>

                    <input
                      id="last-name"
                      value={lastName}
                      onChange={(e) => {
                        setLastName(e.target.value)
                        setSuccess('')
                      }}
                      maxLength={139}
                      disabled={saving}
                      className={inputClass}
                    />
                  </div>

                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="profile-email"
                    className="block text-sm font-medium mb-2"
                  >
                    Email address
                  </label>

                  <input
                    id="profile-email"
                    value={profile.email || ''}
                    disabled
                    className={inputClass}
                  />

                  <p className="text-xs text-neutral-400 mt-2">
                    Email address cannot be changed here.
                  </p>
                </div>

                {/* Account type */}
                <div className="flex items-center gap-3
                  rounded-xl bg-neutral-100 p-3">

                  <User
                    size={18}
                    className="text-neutral-500"
                  />

                  <div>
                    <p className="text-xs text-neutral-500">
                      Account type
                    </p>

                    <p className="text-sm font-medium">
                      {profile.user_type === 'Website User'
                        ? 'MeetFlow User'
                        : profile.user_type}
                    </p>
                  </div>

                </div>

                <div className="flex justify-end">

                  <button
                    type="submit"
                    disabled={saving || !firstName.trim()}
                    className="flex items-center gap-2
                      bg-neutral-900 hover:bg-neutral-700
                      text-white rounded-xl px-5 py-3
                      text-sm font-medium disabled:opacity-50"
                  >

                    {saving ? (
                      <>
                        <LoaderCircle
                          size={16}
                          className="animate-spin"
                        />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save size={16} />
                        Save changes
                      </>
                    )}

                  </button>

                </div>

              </form>

            </section>

            {/* Account security */}
            <section className="bg-white border
              border-neutral-200 rounded-2xl p-6">

              <h2 className="font-semibold">
                Account security
              </h2>

              <p className="text-sm text-neutral-500 mt-1 mb-5">
                Manage your account password.
              </p>

              <div className="flex flex-wrap items-center
                justify-between gap-3 border-t
                border-neutral-100 pt-4">

                <div className="flex items-center gap-3">

                  <Lock
                    size={20}
                    className="text-neutral-500"
                  />

                  <div>
                    <p className="text-sm font-medium">
                      Password
                    </p>

                    <p className="text-xs text-neutral-500 mt-1">
                      Reset your password securely
                    </p>
                  </div>

                </div>

                <a
href={`${import.meta.env.VITE_FRAPPE_URL || 'http://meetflow.localhost:8000'}/login#forgot`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2
                    border border-neutral-200
                    rounded-lg px-3 py-2
                    text-sm font-medium hover:bg-neutral-100"
                >
                  Reset password
                  <ExternalLink size={14} />
                </a>

              </div>

            </section>
          </>

        )}

      </main>

    </div>
  )
}

export default Settings