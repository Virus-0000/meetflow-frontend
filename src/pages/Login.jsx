import { useState } from 'react'

import {
  Video,
  ArrowUpRight,
  Eye,
  EyeOff,
  Mic,
  MonitorUp,
  PhoneOff,
  ArrowRight,
  LoaderCircle,
} from 'lucide-react'

import {
  Navigate,
  useSearchParams,
} from 'react-router-dom'

import { useAuth } from '../context/AuthContext'

function Login() {
  const { user, login, loading: authLoading } = useAuth()

  const [searchParams] = useSearchParams()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Get original destination
  const next = searchParams.get('next')

  // Only allow valid internal MeetFlow routes
  const allowedDestination =
    ['/dashboard', '/history', '/settings'].includes(next) ||
    /^\/meeting\/[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4}$/.test(
      next || ''
    )

  const redirectPath = allowedDestination
    ? next
    : '/dashboard'

  // Handle login
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (loading) return

    setError('')
    setLoading(true)

    try {
      await login(email.trim(), password)

    } catch (err) {
      if ([401, 403].includes(err.response?.status)) {
        setError('Invalid username or password.')
      } else {
        setError('Unable to sign in. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  // Check existing authentication session
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#fafaf9]
        flex items-center justify-center">

        <LoaderCircle
          size={28}
          className="animate-spin text-neutral-500"
        />

      </div>
    )
  }

  // Redirect authenticated users
  if (user && user !== 'Guest') {
    return (
      <Navigate
        to={redirectPath}
        replace
      />
    )
  }

  return (
    <main className="min-h-screen bg-[#fafaf9]
      text-neutral-900 grid lg:grid-cols-2">

      {/* Left section */}
      <section className="flex flex-col
        min-h-screen px-8 md:px-16 py-8">

        {/* Brand */}
        <header className="flex items-center gap-3">

          <div className="bg-neutral-900 text-white
            p-2.5 rounded-xl">

            <Video size={22} />

          </div>

          <span className="text-2xl font-semibold tracking-tight">
            meetflow.
          </span>

        </header>

        {/* Login form */}
        <div className="flex flex-1 items-center
          justify-center py-12">

          <div className="w-full max-w-[380px]">

            <p className="text-xs uppercase
              tracking-[0.2em] text-neutral-500 mb-5">

              Your workspace, connected

            </p>

            <h1 className="text-4xl md:text-5xl
              font-semibold tracking-[-0.05em] leading-tight">

              Good to see<br />you again.

            </h1>

            <p className="text-neutral-500 mt-4 mb-9">
              Sign in to connect with your team.
            </p>

            {/* Error message */}
            {error && (
              <div
                role="alert"
                className="mb-5 rounded-lg
                  border border-red-200 bg-red-50
                  p-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium mb-2"
                >
                  Email or username
                </label>

                <input
                  id="email"
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  autoComplete="username"
                  required
                  disabled={loading}
                  className="w-full rounded-xl border
                    border-neutral-200 bg-white
                    px-4 py-3.5 text-sm outline-none
                    focus:border-neutral-900 transition-colors
                    disabled:opacity-50"
                />
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium mb-2"
                >
                  Password
                </label>

                <div className="relative">

                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) =>
                      setPassword(e.target.value)
                    }
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    disabled={loading}
                    className="w-full rounded-xl border
                      border-neutral-200 bg-white
                      px-4 py-3.5 pr-12 text-sm outline-none
                      focus:border-neutral-900 transition-colors
                      disabled:opacity-50"
                  />

                  <button
                    type="button"
                    aria-label={
                      showPassword
                        ? 'Hide password'
                        : 'Show password'
                    }
                    onClick={() =>
                      setShowPassword((previous) => !previous)
                    }
                    className="absolute right-4 top-1/2
                      -translate-y-1/2 text-neutral-400
                      hover:text-neutral-900"
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>

                </div>

              </div>

              {/* Sign in button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center
                  justify-center gap-3 bg-neutral-900
                  text-white py-3.5 rounded-xl
                  text-sm font-medium hover:bg-neutral-700
                  transition-colors disabled:opacity-50"
              >

                {loading ? (
                  <>
                    <LoaderCircle
                      size={18}
                      className="animate-spin"
                    />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight size={17} />
                  </>
                )}

              </button>

            </form>

            {/* Registration and password recovery */}
            <div className="mt-5 space-y-3 text-center">

              <a
               href={`${import.meta.env.VITE_FRAPPE_URL || 'http://meetflow.localhost:8000'}/login#forgot`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-neutral-500
                  hover:text-neutral-900 hover:underline"
              >
                Forgot password?
              </a>

              <p className="text-sm text-neutral-500">

                Don't have an account?{' '}

                <a
href={`${import.meta.env.VITE_FRAPPE_URL || 'http://meetflow.localhost:8000'}/login#signup`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-neutral-900
                    hover:underline"
                >
                  Create account
                </a>

              </p>

            </div>

            <p className="mt-8 text-sm
              text-neutral-500 text-center">

              A better way to connect.

            </p>

          </div>

        </div>

        <footer className="text-xs text-neutral-400">
          © {new Date().getFullYear()} MeetFlow
        </footer>

      </section>

      {/* Right section */}
      <section className="hidden lg:flex p-4">

        <div className="relative overflow-hidden
          flex flex-col justify-between w-full
          rounded-[28px] bg-[#171717]
          text-white p-10 xl:p-14">

          <div className="flex items-center justify-between">

            <span className="text-sm text-neutral-400">
              Built for better conversations.
            </span>

            <ArrowUpRight size={22} />

          </div>

          {/* Meeting preview */}
          <div className="w-full max-w-lg mx-auto py-10">

            <div className="bg-[#222222] rounded-3xl
              border border-white/10 p-4">

              <div className="flex items-center justify-between mb-4">

                <div>
                  <p className="text-sm font-medium">
                    Design team sync
                  </p>

                  <p className="text-xs text-neutral-500 mt-1">
                    4 participants
                  </p>
                </div>

                <span className="flex items-center
                  gap-2 text-xs text-neutral-400">

                  <span className="w-2 h-2
                    bg-emerald-500 rounded-full" />

                  Live

                </span>

              </div>

              {/* Participant preview */}
              <div className="grid grid-cols-2 gap-2">

                {[
                  ['AM', 'Alex Morgan', 'bg-[#343e35]'],
                  ['SK', 'Sarah Kim', 'bg-[#453a35]'],
                  ['JD', 'James Davis', 'bg-[#38383f]'],
                  ['EW', 'Emma Wilson', 'bg-[#3d3b32]'],
                ].map(([initials, name, color]) => (

                  <div
                    key={name}
                    className={`${color} relative
                      aspect-video rounded-xl flex
                      items-center justify-center`}
                  >

                    <div className="w-14 h-14 rounded-full
                      bg-white/10 flex items-center
                      justify-center text-sm font-medium">

                      {initials}

                    </div>

                    <span className="absolute bottom-2
                      left-3 text-[10px] text-white/70">

                      {name}

                    </span>

                  </div>

                ))}

              </div>

              {/* Meeting control preview */}
              <div className="flex items-center
                justify-center gap-3 mt-5">

                {[Mic, Video, MonitorUp].map((Icon, index) => (

                  <div
                    key={index}
                    className="w-10 h-10 rounded-full
                      bg-white/10 flex items-center
                      justify-center"
                  >

                    <Icon size={17} />

                  </div>

                ))}

                <div className="w-12 h-10 rounded-full
                  bg-red-600 flex items-center justify-center">

                  <PhoneOff size={17} />

                </div>

              </div>

            </div>

          </div>

          {/* Bottom text */}
          <div>

            <h2 className="text-4xl xl:text-5xl
              font-medium tracking-tight leading-tight">

              Distance doesn't<br />matter.

            </h2>

            <p className="text-neutral-400 mt-5
              max-w-sm leading-relaxed">

              Meaningful conversations, seamless collaboration,
              and better connections. All in one place.

            </p>

          </div>

        </div>

      </section>

    </main>
  )
}

export default Login