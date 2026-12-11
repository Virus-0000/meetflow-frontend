import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Video,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowUpRight,
  LoaderCircle,
  Mic,
  MonitorUp,
  PhoneOff,
} from 'lucide-react'

import api from '../services/api'
import zxcvbn from 'zxcvbn'

function Register() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const strength = form.password ? zxcvbn(form.password, [form.fullName, form.email]).score : 0
  const strengthLabels = ['Weak', 'Weak', 'Fair', 'Good', 'Strong']
  const strengthColors = ['bg-red-500', 'bg-red-500', 'bg-amber-500', 'bg-blue-500', 'bg-emerald-500']

  const handleChange = (e) => {
    setError('')
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (loading) return

    setError('')

    if (!form.fullName.trim()) {
      setError('Please enter your full name.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.')
      return
    }

    if (form.password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    if (strength < 2) {
      setError('Weak password. Choose a longer, less predictable password.')
      return
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      await api.post('/method/meetflow.auth.register', {
        full_name: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
      })

      navigate('/login', { replace: true })
    } catch (err) {
      if (err.response?.status === 409) {
        setError('An account with this email already exists.')
      } else if (err.response?.status === 429) {
        setError('Too many attempts. Please try again later.')
      } else if (/password.{0,80}(weak|strength|common|easy)|weak.{0,40}password|PasswordStrength/i.test(JSON.stringify(err.response?.data ?? {}))) {
        setError('Weak password. Please choose a stronger password.')
      } else {
        setError('Unable to create account. Please check your details and try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  const inputClass = `
    w-full rounded-xl border border-neutral-200
    bg-white px-4 py-3.5 text-sm outline-none
    focus:border-neutral-900 transition-colors
    disabled:opacity-50
  `

  return (
    <main className="min-h-screen bg-[#fafaf9]
      text-neutral-900 grid lg:grid-cols-2">

      {/* Left section */}
      <section className="flex flex-col min-h-screen
        px-8 md:px-16 py-8">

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

        {/* Registration form */}
        <div className="flex flex-1 items-center
          justify-center py-10">

          <div className="w-full max-w-[380px]">

            <p className="text-xs uppercase tracking-[0.2em]
              text-neutral-500 mb-5">
              Your workspace, connected
            </p>

            <h1 className="text-4xl md:text-5xl font-semibold
              tracking-[-0.05em] leading-tight">
              Let's get<br />connected.
            </h1>

            <p className="text-neutral-500 mt-4 mb-8">
              Create your account and start connecting.
            </p>

            {error && (
              <div
                role="alert"
                className="mb-5 rounded-lg border border-red-200
                  bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Full name */}
              <div>
                <label
                  htmlFor="fullName"
                  className="block text-sm font-medium mb-2"
                >
                  Full name
                </label>

                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  placeholder="Enter your full name"
                  value={form.fullName}
                  onChange={handleChange}
                  autoComplete="name"
                  maxLength={100}
                  required
                  disabled={loading}
                  className={inputClass}
                />
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium mb-2"
                >
                  Email address
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="name@example.com"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                  maxLength={254}
                  required
                  disabled={loading}
                  className={inputClass}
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
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Create a password"
                    value={form.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={128}
                    required
                    disabled={loading}
                    className={`${inputClass} pr-12`}
                  />

                  <button
                    type="button"
                    aria-label={showPassword
                      ? 'Hide password'
                      : 'Show password'}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2
                      -translate-y-1/2 text-neutral-400
                      hover:text-neutral-900"
                  >
                    {showPassword
                      ? <EyeOff size={18} />
                      : <Eye size={18} />}
                  </button>
                </div>

                <p className="text-xs text-neutral-400 mt-2">
                  Use at least 8 characters. Avoid common or predictable passwords.
                </p>
                {form.password && (
                  <div className="mt-3" aria-live="polite">
                    <div className="flex gap-1">
                      {[0, 1, 2, 3].map((index) => (
                        <div key={index} className={`h-1 flex-1 rounded-full ${index < Math.max(1, strength) ? strengthColors[strength] : 'bg-neutral-200'}`} />
                      ))}
                    </div>
                    <p className="mt-2 text-xs font-medium">Password strength: {strengthLabels[strength]}</p>
                  </div>
                )}
              </div>

              {/* Confirm password */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-sm font-medium mb-2"
                >
                  Confirm password
                </label>

                <div className="relative">
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Confirm your password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    autoComplete="new-password"
                    maxLength={128}
                    required
                    disabled={loading}
                    className={`${inputClass} pr-12`}
                  />

                  <button
                    type="button"
                    aria-label={showConfirmPassword
                      ? 'Hide confirm password'
                      : 'Show confirm password'}
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    className="absolute right-4 top-1/2
                      -translate-y-1/2 text-neutral-400
                      hover:text-neutral-900"
                  >
                    {showConfirmPassword
                      ? <EyeOff size={18} />
                      : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {form.confirmPassword && (
                <p aria-live="polite" className={`text-xs ${form.password === form.confirmPassword ? 'text-emerald-700' : 'text-red-600'}`}>
                  {form.password === form.confirmPassword ? 'Passwords match.' : 'Passwords do not match.'}
                </p>
              )}

              {/* Submit button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center
                  gap-3 bg-neutral-900 text-white py-3.5
                  rounded-xl text-sm font-medium
                  hover:bg-neutral-700 transition-colors
                  disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <LoaderCircle
                      size={18}
                      className="animate-spin"
                    />
                    Creating account...
                  </>
                ) : (
                  <>
                    Create account
                    <ArrowRight size={17} />
                  </>
                )}
              </button>

            </form>

            <p className="mt-6 text-sm text-neutral-500 text-center">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold text-neutral-900
                  hover:underline"
              >
                Sign in
              </Link>
            </p>

            <p className="mt-8 text-sm text-neutral-500 text-center">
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

        <div className="relative overflow-hidden flex flex-col
          justify-between w-full rounded-[28px]
          bg-[#171717] text-white p-10 xl:p-14">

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

                <span className="flex items-center gap-2
                  text-xs text-neutral-400">

                  <span className="w-2 h-2 bg-emerald-500
                    rounded-full" />

                  Live
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">

                {[
                  ['AM', 'Alex Morgan', 'bg-[#343e35]'],
                  ['SK', 'Sarah Kim', 'bg-[#453a35]'],
                  ['JD', 'James Davis', 'bg-[#38383f]'],
                  ['EW', 'Emma Wilson', 'bg-[#3d3b32]'],
                ].map(([initials, name, color]) => (

                  <div
                    key={name}
                    className={`${color} relative aspect-video
                      rounded-xl flex items-center justify-center`}
                  >

                    <div className="w-14 h-14 rounded-full
                      bg-white/10 flex items-center justify-center
                      text-sm font-medium">
                      {initials}
                    </div>

                    <span className="absolute bottom-2 left-3
                      text-[10px] text-white/70">
                      {name}
                    </span>

                  </div>

                ))}

              </div>

              <div className="flex items-center
                justify-center gap-3 mt-5">

                {[Mic, Video, MonitorUp].map((Icon, index) => (
                  <div
                    key={index}
                    className="w-10 h-10 rounded-full bg-white/10
                      flex items-center justify-center"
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

          <div>
            <h2 className="text-4xl xl:text-5xl font-medium
              tracking-tight leading-tight">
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

export default Register
