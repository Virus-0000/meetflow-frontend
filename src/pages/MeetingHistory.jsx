import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  ArrowLeft,
  History,
  Video,
  Clock,
  CalendarX,
  Users,
  Search,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  LoaderCircle,
} from 'lucide-react'

import MeetingDetailsModal from '../components/MeetingDetailsModal'

import {
  getMeetingHistory,
} from '../services/meetingService'

import {
  formatDuration,
  formatDateTime,
} from '../utils/meetingUtils'

const filters = [
  'All',
  'Completed',
  'Cancelled',
]

function MeetingHistory() {
  const navigate = useNavigate()

  const [meetings, setMeetings] = useState([])

  const [stats, setStats] = useState({
    completed: 0,
    cancelled: 0,
    total_duration: 0,
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [reload, setReload] = useState(0)

  const [selectedMeeting, setSelectedMeeting] =
    useState(null)

  // Fetch history whenever filters change
  useEffect(() => {
    let cancelled = false

    const fetchHistory = async () => {
      setLoading(true)
      setError('')

      try {
        const data = await getMeetingHistory(
          page,
          search,
          status
        )

        if (!cancelled) {
          setMeetings(data.meetings)
          setStats(data.stats)
          setHasMore(data.has_more)
        }
      } catch {
        if (!cancelled) {
          setError('Unable to load meeting history.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchHistory()

    return () => {
      cancelled = true
    }
  }, [page, search, status, reload])

  // Submit search
  const handleSearch = (e) => {
    e.preventDefault()

    setPage(1)
    setSearch(searchInput.trim())
  }

  // Change status filter
  const handleFilter = (value) => {
    setPage(1)
    setStatus(value)
  }

  const statCards = [
    {
      title: 'Completed meetings',
      value: stats.completed,
      icon: Video,
    },
    {
      title: 'Total meeting duration',
      value: formatDuration(stats.total_duration),
      icon: Clock,
    },
    {
      title: 'Cancelled meetings',
      value: stats.cancelled,
      icon: CalendarX,
    },
  ]

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">

      {/* Navigation header */}
      <header className="bg-white border-b border-neutral-200">

        <div className="max-w-6xl mx-auto px-5 sm:px-8
          h-16 flex items-center justify-between">

          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2
              text-sm font-medium text-neutral-500
              hover:text-neutral-900"
          >
            <ArrowLeft size={18} />
            Dashboard
          </button>

          <div className="flex items-center gap-2">

            <div className="bg-neutral-900 text-white
              rounded-lg p-2">
              <Video size={17} />
            </div>

            <span className="font-semibold tracking-tight">
              MeetFlow
            </span>

          </div>

        </div>

      </header>

      <main className="max-w-6xl mx-auto px-5 sm:px-8 py-8">

        {/* Page heading */}
        <div className="flex items-center justify-between mb-8">

          <div>

            <h1 className="text-3xl font-semibold tracking-tight">
              Meeting history
            </h1>

            <p className="text-sm text-neutral-500 mt-2">
              View and manage your past meetings.
            </p>

          </div>

          <button
            type="button"
            aria-label="Refresh history"
            title="Refresh history"
            disabled={loading}
            onClick={() => setReload((value) => value + 1)}
            className="bg-white border border-neutral-200
              rounded-xl p-3 hover:bg-neutral-100
              disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={loading ? 'animate-spin' : ''}
            />
          </button>

        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1
          sm:grid-cols-3 gap-4 mb-8">

          {statCards.map(({ title, value, icon: Icon }) => (
            <div
              key={title}
              className="bg-white border border-neutral-200
                rounded-2xl p-5"
            >

              <div className="w-10 h-10 rounded-xl
                bg-neutral-100 flex items-center
                justify-center mb-4">

                <Icon
                  size={20}
                  className="text-neutral-600"
                />

              </div>

              <p className="text-2xl font-semibold tracking-tight">
                {loading ? '—' : error ? '—' : value}
              </p>

              <p className="text-sm text-neutral-500 mt-1">
                {title}
              </p>

            </div>
          ))}

        </div>

        {/* Search and filters */}
        <div className="flex flex-col lg:flex-row
          lg:items-center justify-between gap-4 mb-6">

          <form
            onSubmit={handleSearch}
            className="flex items-center gap-2 w-full lg:max-w-md"
          >

            <div className="relative flex-1">

              <Search
                size={17}
                className="absolute left-3 top-1/2
                  -translate-y-1/2 text-neutral-400"
              />

              <input
                type="search"
                aria-label="Search meetings"
                placeholder="Search by title or code..."
                value={searchInput}
                maxLength={100}
                onChange={(e) =>
                  setSearchInput(e.target.value)
                }
                className="w-full rounded-xl
                  border border-neutral-200 bg-white
                  pl-10 pr-3 py-2.5 text-sm
                  outline-none focus:border-neutral-900"
              />

            </div>

            <button
              type="submit"
              className="bg-neutral-900 text-white
                rounded-xl px-4 py-2.5 text-sm
                font-medium hover:bg-neutral-700"
            >
              Search
            </button>

            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('')
                  setSearch('')
                  setPage(1)
                }}
                className="text-sm text-neutral-500 hover:text-neutral-900"
              >
                Clear
              </button>
            )}

          </form>

          {/* Status filters */}
          <div className="flex flex-wrap items-center
            gap-1 bg-neutral-100 rounded-xl p-1">

            {filters.map((filter) => (
              <button
                key={filter}
                type="button"
                aria-pressed={status === filter}
                onClick={() => handleFilter(filter)}
                className={`px-4 py-2 rounded-lg
                  text-sm font-medium transition-colors ${
                    status === filter
                      ? 'bg-white text-neutral-900 shadow-sm'
                      : 'text-neutral-500 hover:text-neutral-900'
                  }`}
              >
                {filter}
              </button>
            ))}

          </div>

        </div>

        {/* Loading state */}
        {loading ? (

          <div className="bg-white border border-neutral-200
            rounded-2xl min-h-64 flex flex-col
            items-center justify-center">

            <LoaderCircle
              size={28}
              className="animate-spin text-neutral-500"
            />

            <p className="text-sm text-neutral-500 mt-3">
              Loading meeting history...
            </p>

          </div>

        ) : error ? (

          /* Error state */
          <div className="bg-white border border-neutral-200
            rounded-2xl p-10 text-center">

            <p className="text-sm text-red-600">
              {error}
            </p>

            <button
              type="button"
              onClick={() => setReload((value) => value + 1)}
              className="text-sm underline mt-3"
            >
              Try again
            </button>

          </div>

        ) : meetings.length === 0 ? (

          /* Empty state */
          <div className="bg-white border border-neutral-200
            rounded-2xl min-h-64 flex flex-col
            items-center justify-center text-center p-6">

            <div className="bg-neutral-100 rounded-2xl
              w-14 h-14 flex items-center justify-center mb-4">

              <History
                size={26}
                className="text-neutral-500"
              />

            </div>

            <h3 className="font-semibold">
              No meetings found
            </h3>

            <p className="text-sm text-neutral-500 mt-2">
              {search || status !== 'All'
                ? 'Try changing your search or filters.'
                : 'Your completed and cancelled meetings will appear here.'}
            </p>

          </div>

        ) : (

          /* Meeting history list */
          <div className="space-y-3">

            {meetings.map((meeting) => {

              const isCompleted =
                meeting.status === 'Completed'

              const date =
                meeting.started_at_iso ||
                meeting.scheduled_start_iso

              return (
                <div
                  key={meeting.name}
                  className="bg-white border border-neutral-200
                    rounded-2xl p-5"
                >

                  {/* Meeting header */}
                  <div className="flex flex-wrap items-center gap-4">

                    <div className="w-12 h-12 shrink-0
                      bg-neutral-100 rounded-xl
                      flex items-center justify-center">

                      {isCompleted ? (
                        <Video
                          size={22}
                          className="text-neutral-600"
                        />
                      ) : (
                        <CalendarX
                          size={22}
                          className="text-neutral-600"
                        />
                      )}

                    </div>

                    <div className="flex-1 min-w-0">

                      <h3 className="font-semibold break-words">
                        {meeting.meeting_title}
                      </h3>

                      <p className="text-xs text-neutral-500 mt-1">
                        {formatDateTime(date)}
                        {' · '}
                        {meeting.meeting_type}
                        {' · '}
                        {meeting.viewer_role}
                      </p>

                      <p className="text-xs font-mono
                        text-neutral-400 mt-2">

                        {meeting.meeting_code}

                      </p>

                    </div>

                    <span className={`rounded-full
                      px-3 py-1.5 text-xs ${
                        isCompleted
                          ? 'bg-green-50 text-green-700'
                          : 'bg-red-50 text-red-600'
                      }`}
                    >
                      {meeting.status}
                    </span>

                  </div>

                  {/* Description */}
                  {meeting.description && (
                    <p className="text-sm text-neutral-500
                      mt-3 break-words">

                      {meeting.description}

                    </p>
                  )}

                  {/* Meeting footer */}
                  <div className="flex flex-wrap
                    items-center justify-between gap-3
                    border-t border-neutral-100 mt-4 pt-4">

                    <div className="flex flex-wrap
                      items-center gap-4">

                      <span className="flex items-center
                        gap-2 text-xs text-neutral-500">

                        <Clock size={15} />

                        {isCompleted
                          ? formatDuration(meeting.meeting_duration)
                          : '—'}

                      </span>

                      <span className="flex items-center
                        gap-2 text-xs text-neutral-500">

                        <Users size={15} />

                        {meeting.total_participants || 0}
                        {' participants'}

                      </span>

                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setSelectedMeeting(meeting)
                      }
                      className="flex items-center gap-2
                        border border-neutral-200
                        rounded-lg px-3 py-2 text-sm
                        font-medium hover:bg-neutral-100"
                    >
                      View details
                      <ChevronRight size={16} />
                    </button>

                  </div>

                </div>
              )
            })}

          </div>

        )}

        {/* Pagination */}
        {!loading && !error && (
          <div className="flex items-center
            justify-between mt-6">

            <button
              type="button"
              disabled={page === 1}
              onClick={() =>
                setPage((value) => value - 1)
              }
              className="flex items-center gap-2
                border border-neutral-200 bg-white
                rounded-lg px-3 py-2 text-sm font-medium
                hover:bg-neutral-100 disabled:opacity-40
                disabled:cursor-not-allowed"
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <span className="text-sm text-neutral-500">
              Page {page}
            </span>

            <button
              type="button"
              disabled={!hasMore}
              onClick={() =>
                setPage((value) => value + 1)
              }
              className="flex items-center gap-2
                border border-neutral-200 bg-white
                rounded-lg px-3 py-2 text-sm font-medium
                hover:bg-neutral-100 disabled:opacity-40
                disabled:cursor-not-allowed"
            >
              Next
              <ChevronRight size={16} />
            </button>

          </div>
        )}

      </main>

      {/* Meeting details modal */}
      {selectedMeeting && (
        <MeetingDetailsModal
          key={selectedMeeting.name}
          meetingCode={selectedMeeting.meeting_code}
          onClose={() => setSelectedMeeting(null)}
        />
      )}

    </div>
  )
}

export default MeetingHistory