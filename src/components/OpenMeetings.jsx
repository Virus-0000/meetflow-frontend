import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  Video,
  RefreshCw,
  ArrowUpRight,
  LoaderCircle,
  PhoneOff,
} from 'lucide-react'

import {
  getOpenMeetings,
  endMeeting,
} from '../services/meetingService'

function OpenMeetings() {
  const navigate = useNavigate()

  const [meetings, setMeetings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)

  const [ending, setEnding] = useState(null)
  const [actionError, setActionError] = useState('')
  const [selectedMeeting, setSelectedMeeting] = useState(null)

  // Retrieve open meetings
  useEffect(() => {
    let cancelled = false

    const fetchMeetings = async () => {
      setLoading(true)
      setError('')
      setActionError('')

      try {
        const data = await getOpenMeetings()

        if (!cancelled) {
          setMeetings(data)
        }

      } catch {
        if (!cancelled) {
          setError('Unable to load open meetings.')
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
  }, [reload])

  // End meeting for everyone
  const handleEndMeeting = async () => {
    if (!selectedMeeting || ending || loading) return

    const meeting = selectedMeeting

    if (
      meeting.viewer_role !== 'Host' ||
      meeting.status !== 'Active'
    ) {
      return
    }

    setEnding(meeting.name)
    setActionError('')

    try {
      await endMeeting(meeting.meeting_code)

      setMeetings((previous) =>
        previous.filter(
          (item) => item.name !== meeting.name
        )
      )

      setSelectedMeeting(null)

    } catch (err) {
      console.error('Unable to end meeting:', err.message)

      setActionError(
        'Unable to end meeting. Please try again.'
      )

    } finally {
      setEnding(null)
    }
  }

  return (
    <section
      id="open-meetings"
      className="mt-10 scroll-mt-6"
    >

      {/* Header */}
      <div className="flex items-center justify-between mb-4">

        <h2 className="text-lg font-semibold tracking-tight">
          Open meetings
        </h2>

        <button
          type="button"
          aria-label="Refresh open meetings"
          disabled={
            loading ||
            Boolean(ending) ||
            Boolean(selectedMeeting)
          }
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

      {/* Action error */}
      {actionError && !selectedMeeting && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200
            text-red-600 text-sm rounded-xl p-3 mb-4"
        >
          {actionError}
        </div>
      )}

      {/* Loading state */}
      {loading ? (

        <div className="bg-white border border-neutral-200
          rounded-2xl p-8 flex justify-center">

          <LoaderCircle
            size={24}
            className="animate-spin text-neutral-500"
          />

        </div>

      ) : error ? (

        /* Error state */
        <div className="bg-white border border-neutral-200
          rounded-2xl p-6 text-center">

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
          rounded-2xl p-8 text-center">

          <Video
            size={26}
            className="mx-auto text-neutral-400 mb-3"
          />

          <h3 className="text-sm font-medium">
            No open meetings
          </h3>

          <p className="text-xs text-neutral-500 mt-2">
            Your unfinished meetings will appear here.
          </p>

        </div>

      ) : (

        /* Meeting list */
        <div className="space-y-3">

          {meetings.map((meeting) => (
            <div
              key={meeting.name}
              className="bg-white border border-neutral-200
                rounded-2xl p-4"
            >

              <div className="flex flex-wrap items-center gap-3">

                {/* Meeting icon */}
                <div className="w-11 h-11 shrink-0
                  rounded-xl bg-neutral-100 flex
                  items-center justify-center">

                  <Video
                    size={20}
                    className="text-neutral-600"
                  />

                </div>

                {/* Meeting details */}
                <div className="flex-1 min-w-0">

                  <h3 className="font-medium text-sm break-words">
                    {meeting.meeting_title}
                  </h3>

                  <p className="text-xs text-neutral-500 mt-1">
                    {meeting.meeting_type}
                    {' · '}
                    {meeting.viewer_role}
                  </p>

                  <p className="text-xs font-mono
                    text-neutral-400 mt-1">

                    {meeting.meeting_code}

                  </p>

                </div>

                {/* Status */}
                <span className={`text-xs
                  rounded-full px-3 py-1 ${
                    meeting.status === 'Active'
                      ? 'bg-green-50 text-green-700'
                      : 'bg-neutral-100 text-neutral-500'
                  }`}>

                  {meeting.status}

                </span>

              </div>

              {/* Meeting actions */}
              <div className="flex flex-wrap justify-end
                gap-2 border-t border-neutral-100
                mt-3 pt-3">

                {/* End meeting — host only */}
                {meeting.viewer_role === 'Host' &&
                  meeting.status === 'Active' && (

                    <button
                      type="button"
                      disabled={Boolean(ending)}
                      onClick={() => {
                        setActionError('')
                        setSelectedMeeting(meeting)
                      }}
                      className="flex items-center gap-2
                        border border-red-200
                        text-red-600 hover:bg-red-50
                        px-4 py-2 rounded-lg
                        text-xs font-medium
                        transition-colors
                        disabled:opacity-50"
                    >

                      {ending === meeting.name ? (
                        <LoaderCircle
                          size={15}
                          className="animate-spin"
                        />
                      ) : (
                        <PhoneOff size={15} />
                      )}

                      {ending === meeting.name
                        ? 'Ending...'
                        : 'End meeting'}

                    </button>

                  )}

                {/* Resume or start meeting */}
                <button
                  type="button"
                  disabled={Boolean(ending)}
                  onClick={() =>
                    navigate(
                      `/meeting/${encodeURIComponent(meeting.meeting_code)}`
                    )
                  }
                  className="flex items-center gap-2
                    bg-neutral-900 text-white
                    hover:bg-neutral-700
                    px-4 py-2 rounded-lg
                    text-xs font-medium
                    transition-colors
                    disabled:opacity-50"
                >

                  {meeting.status === 'Active'
                    ? 'Resume meeting'
                    : 'Start meeting'}

                  <ArrowUpRight size={15} />

                </button>

              </div>

            </div>
          ))}

        </div>

      )}

      {/* End meeting confirmation modal */}
      {selectedMeeting && (
        <div className="fixed inset-0 z-50
          bg-black/50 backdrop-blur-sm
          flex items-center justify-center p-4">

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="end-meeting-title"
            className="w-full max-w-sm bg-white
              rounded-2xl shadow-2xl p-6"
          >

            {/* Icon */}
            <div className="w-12 h-12 rounded-xl
              bg-red-50 flex items-center
              justify-center mb-5">

              <PhoneOff
                size={23}
                className="text-red-600"
              />

            </div>

            {/* Heading */}
            <h3
              id="end-meeting-title"
              className="text-xl font-semibold tracking-tight"
            >
              End meeting?
            </h3>

            <p className="text-sm text-neutral-500
              leading-relaxed mt-2">

              Are you sure you want to end{' '}

              <span className="font-medium text-neutral-900">
                {selectedMeeting.meeting_title}
              </span>

              {' '}for everyone?

            </p>

            {/* Meeting information */}
            <div className="bg-neutral-50
              border border-neutral-200
              rounded-xl p-3 mt-4">

              <p className="text-sm font-medium break-words">
                {selectedMeeting.meeting_title}
              </p>

              <p className="text-xs font-mono
                text-neutral-500 mt-1">

                {selectedMeeting.meeting_code}

              </p>

            </div>

            <p className="text-xs text-neutral-500 mt-4
              leading-relaxed">

              All connected participants will be disconnected.
              Meeting history and attendance will be preserved.

            </p>

            {/* Modal error */}
            {actionError && (
              <div
                role="alert"
                className="bg-red-50 border border-red-200
                  text-red-600 rounded-lg p-3
                  text-xs mt-4"
              >
                {actionError}
              </div>
            )}

            {/* Confirmation buttons */}
            <div className="grid grid-cols-2 gap-3 mt-6">

              <button
                type="button"
                disabled={Boolean(ending)}
                onClick={() => {
                  setSelectedMeeting(null)
                  setActionError('')
                }}
                className="border border-neutral-200
                  hover:bg-neutral-50 rounded-xl
                  py-3 text-sm font-medium
                  disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={Boolean(ending)}
                onClick={handleEndMeeting}
                className="flex items-center justify-center
                  gap-2 bg-red-600 hover:bg-red-700
                  text-white rounded-xl py-3
                  text-sm font-medium
                  disabled:opacity-50"
              >

                {ending ? (
                  <>
                    <LoaderCircle
                      size={16}
                      className="animate-spin"
                    />
                    Ending...
                  </>
                ) : (
                  'End meeting'
                )}

              </button>

            </div>

          </div>

        </div>
      )}

    </section>
  )
}

export default OpenMeetings