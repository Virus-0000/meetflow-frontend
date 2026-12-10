import OpenMeetings from '../components/OpenMeetings'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import CreateMeetingModal from '../components/CreateMeetingModal'
import JoinMeetingModal from '../components/JoinMeetingModal'
import ScheduleMeetingModal from '../components/ScheduleMeetingModal'
import UpcomingMeetings from '../components/UpcomingMeetings'
import { getUserProfile } from '../services/userService'


import {
  Video,
  House,
  CalendarDays,
  History,
  Settings,
  LogOut,
  Plus,
//   MonitorUp,
  ArrowUpRight,
  Menu,
  X,
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'

const navigation = [
  { label: 'Overview', icon: House },
  { label: 'Meetings', icon: Video },
  { label: 'Schedule', icon: CalendarDays },
  { label: 'History', icon: History },
  { label: 'Settings', icon: Settings },
]

const actions = [
  {
    title: 'New meeting',
    description: 'Start an instant meeting',
    icon: Video,
  },
  {
    title: 'Join meeting',
    description: 'Enter a meeting code',
    icon: Plus,
  },
  {
    title: 'Schedule',
    description: 'Plan your next meeting',
    icon: CalendarDays,
  },
//   {
//     title: 'Share screen',
//     description: 'Present to your team',
//     icon: MonitorUp,
//   },
]

function Dashboard() {
  const { user, logout } = useAuth()

  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [error, setError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)

  const [showCreateMeeting, setShowCreateMeeting] =
    useState(false)

  const [showJoinMeeting, setShowJoinMeeting] =
    useState(false)

  const [showScheduleMeeting, setShowScheduleMeeting] =
    useState(false)

  const [scheduleRefreshKey, setScheduleRefreshKey] =
    useState(0)
    const [profile, setProfile] = useState(null)

const name =
  profile?.full_name ||
  user?.split('@')[0] ||
  'User'

  const hour = new Date().getHours()

  const greeting =
    hour < 12
      ? 'Good morning'
      : hour < 17
        ? 'Good afternoon'
        : 'Good evening'

  const date = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
  useEffect(() => {
  let cancelled = false

  setProfile(null)

  if (!user || user === 'Guest') return

  const fetchProfile = async () => {
    try {
      const data = await getUserProfile()

      if (!cancelled) {
        setProfile(data)
      }
    } catch {
      // Continue using the email username as fallback
    }
  }

  fetchProfile()

  return () => {
    cancelled = true
  }
}, [user])

  const handleLogout = async () => {
    setError('')
    setLoggingOut(true)

    try {
      await logout()
    } catch {
      setError('Unable to log out. Please try again.')
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#fafaf9] text-neutral-900">

      {/* Create meeting modal */}
      {showCreateMeeting && (
        <CreateMeetingModal
          onClose={() => setShowCreateMeeting(false)}
        />
      )}
      

      {/* Join meeting modal */}
      {showJoinMeeting && (
        <JoinMeetingModal
          onClose={() => setShowJoinMeeting(false)}
        />
      )}

      {/* Schedule meeting modal */}
      {showScheduleMeeting && (
        <ScheduleMeetingModal
          onClose={() => {
            setShowScheduleMeeting(false)

            setScheduleRefreshKey(
              (previous) => previous + 1
            )
          }}
        />
      )}
      

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/30 z-30 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40
          w-64 bg-white border-r border-neutral-200
          flex flex-col transition-transform duration-200 ${
            sidebarOpen
              ? 'translate-x-0'
              : '-translate-x-full'
          } lg:translate-x-0`}
      >

        {/* Logo */}
        <div className="flex items-center gap-3 px-6 h-20">

          <div className="bg-neutral-900 text-white rounded-xl p-2.5">
            <Video size={22} />
          </div>

          <span className="text-2xl font-semibold tracking-tight">
            meetflow.
          </span>

          <button
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
            className="ml-auto lg:hidden"
          >
            <X size={20} />
          </button>

        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 pt-8">

          <p className="px-3 mb-4 text-[11px]
            uppercase tracking-widest
            font-medium text-neutral-400">

            Workspace

          </p>

          <div className="space-y-1">

            {navigation.map(({ label, icon: Icon }) => {

  // Separate page navigation
  if (label === 'History' || label === 'Settings') {
    return (
      <Link
        key={label}
        to={label === 'History' ? '/history' : '/settings'}
        onClick={() => setSidebarOpen(false)}
        className="w-full flex items-center
          gap-3 px-3 py-3 rounded-lg text-sm
          text-neutral-600 hover:bg-neutral-100
          hover:text-neutral-900 transition-colors"
      >
        <Icon size={19} strokeWidth={1.7} />
        {label}
      </Link>
    )
  }

  // Dashboard section navigation
  const handleNavigation = () => {
    setSidebarOpen(false)

    if (label === 'Overview') {
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      })
    }

    if (label === 'Meetings') {
      document
        .getElementById('open-meetings')
        ?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        })
    }

    if (label === 'Schedule') {
      document
        .getElementById('upcoming-meetings')
        ?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        })
    }
  }

  return (
    <button
      key={label}
      type="button"
      onClick={handleNavigation}
      className={`w-full flex items-center
        gap-3 px-3 py-3 rounded-lg
        text-sm transition-colors ${
          label === 'Overview'
            ? 'bg-neutral-100 text-neutral-900 font-medium'
            : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
        }`}
    >
      <Icon size={19} strokeWidth={1.7} />
      {label}
    </button>
  )
})}

          </div>

        </nav>

        {/* User information */}
        <div className="border-t border-neutral-200 p-4">

          <div className="flex items-center gap-3 px-2 py-3">

            <div className="w-10 h-10 shrink-0
              bg-neutral-200 rounded-full flex
              items-center justify-center font-semibold">

              {name.charAt(0).toUpperCase()}

            </div>

            <div className="min-w-0">

              <p className="text-sm font-medium truncate">
                {name}
              </p>

              <p className="text-xs text-neutral-500 truncate">
                {user}
              </p>

            </div>

          </div>

          {/* Logout */}
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full flex items-center
              gap-3 px-3 py-3 mt-2 text-sm
              text-neutral-600 hover:bg-neutral-100
              rounded-lg transition-colors
              disabled:opacity-50"
          >
            <LogOut size={18} />

            {loggingOut ? 'Signing out...' : 'Log out'}

          </button>

          {error && (
            <p
              role="alert"
              className="text-red-600 text-xs mt-2"
            >
              {error}
            </p>
          )}

        </div>

      </aside>

      {/* Main content */}
      <main className="lg:ml-64">

        {/* Header */}
        <header className="h-20 px-6 md:px-10
          border-b border-neutral-200 bg-white
          flex items-center justify-between">

          <div className="flex items-center gap-4">

            <button
              aria-label="Open sidebar"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden"
            >
              <Menu size={24} />
            </button>

            <span className="text-sm font-medium text-neutral-600">
              Overview
            </span>

          </div>

          <div className="flex items-center gap-3">

            <div className="w-9 h-9 rounded-full
              bg-neutral-200 flex items-center
              justify-center text-sm font-medium">

              {name.charAt(0).toUpperCase()}

            </div>

            <span className="hidden sm:block text-sm font-medium">
              {name}
            </span>

          </div>

        </header>

        {/* Dashboard content */}
        <div className="max-w-6xl mx-auto px-6 md:px-10 py-12">

          {/* Welcome section */}
          <section className="mb-10">

            <p className="text-xs font-medium uppercase
              tracking-[0.18em] text-neutral-500 mb-4">

              {date}

            </p>

            <h1 className="text-3xl md:text-5xl
              font-semibold tracking-[-0.05em]">

              {greeting}, {name}.

            </h1>

            <p className="text-neutral-500 mt-4">
              Great conversations start here.
            </p>

          </section>

          {/* Quick actions */}
          <section>

            <h2 className="text-sm font-medium mb-4">
              Quick actions
            </h2>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">

              {actions.map(
                ({ title, description, icon: Icon }, index) => (

                  <button
                    key={title}
                    type="button"
                    onClick={() => {

                      if (index === 0) {
                        setShowCreateMeeting(true)
                      }

                      if (index === 1) {
                        setShowJoinMeeting(true)
                      }

                      if (index === 2) {
                        setShowScheduleMeeting(true)
                      }

                    }}
                    // title={
                    //   index < 3 ? title : 'Coming soon'
                    // }

                    title={title}
                    className={`group text-left
                      rounded-2xl p-6 min-h-44 flex
                      flex-col justify-between border ${
                        index === 0
                          ? 'bg-neutral-900 text-white border-neutral-900'
                          : 'bg-white border-neutral-200 text-neutral-900'
                      } ${
                        index > 2
                          ? 'cursor-not-allowed'
                          : ''
                      }`}
                  >

                    <div className="flex items-center justify-between">

                      <div
                        className={`p-3 rounded-xl ${
                          index === 0
                            ? 'bg-white/10'
                            : 'bg-neutral-100'
                        }`}
                      >
                        <Icon size={23} strokeWidth={1.7} />
                      </div>

                      <ArrowUpRight
                        size={18}
                        className="text-neutral-400"
                      />

                    </div>

                    <div className="mt-6">

                      <h3 className="font-semibold">
                        {title}
                      </h3>

                      <p
                        className={`text-xs mt-1.5 ${
                          index === 0
                            ? 'text-neutral-400'
                            : 'text-neutral-500'
                        }`}
                      >
                        {description}
                      </p>

                    </div>

                  </button>

                )
              )}

            </div>

          </section>

        {/* Open meetings */}
<OpenMeetings />

{/* Upcoming meetings */}
<div
  id="upcoming-meetings"
  className="scroll-mt-6"
>
  <UpcomingMeetings
    refreshKey={scheduleRefreshKey}
  />
</div>

          {/* Footer */}
          <footer className="mt-10 text-xs text-neutral-400">
            © {new Date().getFullYear()} MeetFlow
          </footer>

        </div>

      </main>

    </div>
  )
}

export default Dashboard