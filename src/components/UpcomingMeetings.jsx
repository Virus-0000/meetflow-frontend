import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import CancelMeetingModal from './CancelMeetingModal'


import RescheduleMeetingModal from './RescheduleMeetingModal'

import {
  CalendarDays,
  Clock,
  Link2,
  Check,
  LoaderCircle,
  RefreshCw,
  Video,
  Pencil,
  Trash2,
} from 'lucide-react'

import {
  getUpcomingMeetings,
} from '../services/meetingService'

function UpcomingMeetings({ refreshKey }) {
  const navigate = useNavigate()

  const [meetings, setMeetings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(null)
  const [reload, setReload] = useState(0)
  const [selectedMeeting, setSelectedMeeting] = useState(null)
  const [currentTime, setCurrentTime] = useState(Date.now())
  const [meetingToCancel, setMeetingToCancel] = useState(null)

  // Update current time every second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now())
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  // Fetch upcoming meetings
  useEffect(() => {
    let cancelled = false

    const fetchMeetings = async () => {
      setLoading(true)
      setError('')

      try {
        const data = await getUpcomingMeetings()

        if (!cancelled) {
          setMeetings(data)
        }
      } catch {
        if (!cancelled) {
          setError('Unable to load upcoming meetings.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchMeetings()

    return () => {
      cancelled = true
    }
  }, [refreshKey, reload])

  // Copy meeting invitation link
  const copyLink = async (meetingCode) => {
    const link =
      `${window.location.origin}/meeting/${encodeURIComponent(meetingCode)}`

    try {
      await navigator.clipboard.writeText(link)
      setCopied(meetingCode)
    } catch {
      window.prompt('Copy invitation link:', link)
    }
  }

  return (
    <section className="mt-12">

      {/* Header */}
      <div className="flex items-center justify-between mb-5">

        <h2 className="text-lg font-semibold tracking-tight">
          Upcoming meetings
        </h2>

        <button
          type="button"
          title="Refresh meetings"
          aria-label="Refresh meetings"
          disabled={loading}
          onClick={() => setReload((value) => value + 1)}
          className="p-2 rounded-lg text-neutral-500
            hover:bg-neutral-100 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? 'animate-spin' : ''}
          />
        </button>

      </div>

      {/* Loading state */}
      {loading ? (
        <div className="bg-white border border-neutral-200
          rounded-2xl min-h-48 flex flex-col
          items-center justify-center">

          <LoaderCircle
            size={26}
            className="animate-spin text-neutral-500"
          />

          <p className="text-sm text-neutral-500 mt-3">
            Loading meetings...
          </p>

        </div>

      ) : error ? (

        /* Error state */
        <div className="bg-white border border-neutral-200
          rounded-2xl p-8 text-center">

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
          items-center justify-center text-center p-8">

          <div className="w-14 h-14 rounded-2xl
            bg-neutral-100 flex items-center
            justify-center mb-5">

            <CalendarDays
              size={25}
              className="text-neutral-500"
              strokeWidth={1.5}
            />

          </div>

          <h3 className="font-semibold">
            Your schedule is clear
          </h3>

          <p className="text-sm text-neutral-500 mt-2">
            Your upcoming meetings will appear here.
          </p>

        </div>

      ) : (

        /* Meeting list */
        <div className="space-y-3">

          {meetings.map((meeting) => {
            const date = new Date(
              meeting.scheduled_start_iso
            )

            const day = date.getDate()

            const month = date.toLocaleDateString(
              'en-IN',
              { month: 'short' }
            )

            const formattedDate = date.toLocaleDateString(
              'en-IN',
              {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              }
            )

            const formattedTime = date.toLocaleTimeString(
              'en-IN',
              {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true,
              }
            )

            // Check if scheduled time has arrived
            const overdue = date.getTime() <= currentTime

            return (
              <div
                key={meeting.name}
                className="bg-white border border-neutral-200
                  rounded-2xl p-5"
              >

                <div className="flex flex-wrap
                  items-center gap-4">

                  {/* Calendar card */}
                  <div className="w-16 h-16 shrink-0
                    rounded-xl bg-neutral-100 flex
                    flex-col items-center justify-center">

                    <span className="text-2xl font-semibold">
                      {day}
                    </span>

                    <span className="text-xs uppercase
                      tracking-wider text-neutral-500">
                      {month}
                    </span>

                  </div>

                  {/* Meeting information */}
                  <div className="flex-1 min-w-0">

                    <h3 className="font-semibold break-words">
                      {meeting.meeting_title}
                    </h3>

                    <p className="flex flex-wrap items-center
                      gap-2 text-xs text-neutral-500 mt-2">

                      <Clock size={14} />

                      {formattedDate} · {formattedTime}

                    </p>

                    <p className="text-xs font-mono
                      text-neutral-400 mt-2">

                      {meeting.meeting_code}

                    </p>

                  </div>

                  {/* Status */}
                  <span
                    className={`text-xs px-3 py-1.5
                      rounded-full ${
                        overdue
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-neutral-100 text-neutral-600'
                      }`}
                  >
                    {overdue
                      ? 'Ready to start'
                      : 'Scheduled'}
                  </span>

                </div>

                {/* Meeting description */}
                {meeting.description && (
                  <p className="text-sm text-neutral-500
                    mt-4 break-words">

                    {meeting.description}

                  </p>
                )}

                {/* Meeting actions */}
                <div className="flex flex-wrap items-center
                  justify-end gap-2 border-t
                  border-neutral-100 mt-4 pt-4">

                  {/* Reschedule meeting */}
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedMeeting(meeting)
                    }
                    className="flex items-center gap-2
                      text-sm font-medium px-3 py-2
                      rounded-lg border border-neutral-200
                      hover:bg-neutral-100 transition-colors"
                  >
                    <Pencil size={15} />
                    Reschedule
                  </button>

                  {/* Cancel meeting */}
<button
  type="button"
  onClick={() => setMeetingToCancel(meeting)}
  className="flex items-center gap-2
    text-sm font-medium px-3 py-2
    rounded-lg border border-red-200
    text-red-600 hover:bg-red-50
    transition-colors"
>
  <Trash2 size={15} />
  Cancel
</button>

                  {/* Copy invitation link */}
                  <button
                    type="button"
                    onClick={() =>
                      copyLink(meeting.meeting_code)
                    }
                    className="flex items-center gap-2
                      text-sm font-medium px-3 py-2
                      rounded-lg border border-neutral-200
                      hover:bg-neutral-100 transition-colors"
                  >
                    {copied === meeting.meeting_code ? (
                      <>
                        <Check
                          size={16}
                          className="text-green-600"
                        />
                        Copied
                      </>
                    ) : (
                      <>
                        <Link2 size={16} />
                        Copy link
                      </>
                    )}
                  </button>

                  {/* Start scheduled meeting */}
                  <button
                    type="button"
                    disabled={!overdue}
                    title={
                      overdue
                        ? 'Start meeting'
                        : 'Available at the scheduled time'
                    }
                    onClick={() =>
                      navigate(
                        `/meeting/${encodeURIComponent(meeting.meeting_code)}`
                      )
                    }
                    className="flex items-center gap-2
                      bg-neutral-900 hover:bg-neutral-700
                      text-white px-4 py-2 rounded-lg
                      text-sm font-medium transition-colors
                      disabled:bg-neutral-100
                      disabled:text-neutral-400
                      disabled:cursor-not-allowed"
                  >
                    <Video size={16} />
                    Start meeting
                  </button>

                </div>

              </div>
            )
          })}

        </div>

      )}

      {/* Reschedule meeting modal */}
      {selectedMeeting && (
        <RescheduleMeetingModal
          key={selectedMeeting.name}
          meeting={selectedMeeting}
          onClose={() => setSelectedMeeting(null)}
          onSuccess={() => {
            setSelectedMeeting(null)
            setReload((previous) => previous + 1)
          }}
        />
      )}

      {/* Cancel meeting modal */}
{meetingToCancel && (
  <CancelMeetingModal
    key={meetingToCancel.name}
    meeting={meetingToCancel}
    onClose={() => setMeetingToCancel(null)}
    onSuccess={() => {
      setMeetingToCancel(null)

      setReload((previous) => previous + 1)
    }}
  />
)}
    </section>
  )
}

export default UpcomingMeetings