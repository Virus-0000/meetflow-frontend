import { useEffect, useRef, useState } from 'react'

import {
  Video,
  X,
  User,
  LoaderCircle,
} from 'lucide-react'

import {
  getMeetingDetails,
} from '../services/meetingService'

import {
  formatDuration,
  formatDateTime,
} from '../utils/meetingUtils'

function MeetingDetailsModal({
  meetingCode,
  onClose,
}) {
  const dialogRef = useRef(null)

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Open native dialog
  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog.open) {
      dialog.showModal()
    }

    return () => {
      if (dialog.open) dialog.close()
    }
  }, [])

  // Fetch meeting details
  useEffect(() => {
    let cancelled = false

    const fetchDetails = async () => {
      setLoading(true)
      setError('')

      try {
        const response = await getMeetingDetails(
          meetingCode
        )

        if (!cancelled) {
          setData(response)
        }
      } catch {
        if (!cancelled) {
          setError('Unable to load meeting details.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchDetails()

    return () => {
      cancelled = true
    }
  }, [meetingCode])

  const meeting = data?.meeting
  const participants = data?.participants || []

  const details = meeting ? [
    ['Meeting code', meeting.meeting_code],
    ['Meeting type', meeting.meeting_type],
    ['Duration', formatDuration(meeting.meeting_duration)],
    ['Participants', meeting.total_participants],
    ['Scheduled for', formatDateTime(meeting.scheduled_start_iso)],
    ['Started at', formatDateTime(meeting.started_at_iso)],
    ['Ended at', formatDateTime(meeting.ended_at_iso)],
    ['Your role', meeting.viewer_role],
  ] : []

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="meeting-details-title"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      className="fixed inset-0 m-auto
        w-[calc(100%-2rem)] max-w-lg
        max-h-[90dvh] overflow-y-auto
        rounded-2xl bg-white p-5
        text-neutral-900 shadow-xl
        backdrop:bg-black/40"
    >

      {/* Header */}
      <div className="flex items-center justify-between mb-4">

        <div className="bg-neutral-900 text-white p-2.5 rounded-xl">
          <Video size={20} />
        </div>

        <button
          type="button"
          aria-label="Close details"
          onClick={onClose}
          className="text-neutral-400 hover:text-neutral-900"
        >
          <X size={20} />
        </button>

      </div>

      <h2
        id="meeting-details-title"
        className="text-xl font-semibold break-words"
      >
        {meeting?.meeting_title || 'Meeting details'}
      </h2>

      {loading ? (

        <div className="py-16 flex justify-center">
          <LoaderCircle
            size={26}
            className="animate-spin text-neutral-500"
          />
        </div>

      ) : error ? (

        <p className="py-8 text-sm text-red-600">
          {error}
        </p>

      ) : meeting && (

        <>
          {/* Status */}
          <span className={`inline-block mt-2
            rounded-full px-3 py-1 text-xs ${
              meeting.status === 'Completed'
                ? 'bg-green-50 text-green-700'
                : 'bg-red-50 text-red-600'
            }`}
          >
            {meeting.status}
          </span>

          {meeting.description && (
            <p className="text-sm text-neutral-500 mt-3 break-words">
              {meeting.description}
            </p>
          )}

          {/* Meeting information */}
          <div className="grid grid-cols-2 gap-2 mt-4">

            {details.map(([label, value]) => (
              <div
                key={label}
                className="bg-neutral-100 rounded-xl p-3 min-w-0"
              >
                <p className="text-xs text-neutral-500 mb-1">
                  {label}
                </p>

                <p className="text-sm font-medium break-words">
                  {value ?? '—'}
                </p>
              </div>
            ))}

          </div>

          {/* Attendance records */}
          <div className="mt-5">

            <h3 className="font-semibold">
              {data.is_host
                ? 'Participant attendance'
                : 'Your attendance'}
            </h3>

            <p className="text-xs text-neutral-500 mt-1 mb-3">
              {participants.length} attendance records
            </p>

            {participants.length === 0 ? (

              <div className="text-center bg-neutral-50
                rounded-xl p-6 text-sm text-neutral-500">

                No attendance records available.

              </div>

            ) : (

              <div className="divide-y divide-neutral-100">

                {participants.map((participant) => (
                  <div
                    key={participant.name}
                    className="flex items-start gap-3 py-3"
                  >

                    <div className="w-9 h-9 shrink-0
                      rounded-full bg-neutral-100 flex
                      items-center justify-center">

                      <User
                        size={17}
                        className="text-neutral-500"
                      />

                    </div>

                    <div className="flex-1 min-w-0">

                      <p className="text-sm font-medium break-words">
                        {participant.participant_name}
                      </p>

                      <p className="text-xs text-neutral-400 mt-1">
                        {participant.role}
                      </p>

                      <p className="text-xs text-neutral-500 mt-2">
                        Joined: {formatDateTime(
                          participant.joined_at_iso
                        )}
                      </p>

                      <p className="text-xs text-neutral-500 mt-1">
                        Left: {formatDateTime(
                          participant.left_at_iso
                        )}
                      </p>

                    </div>

                    <span className="text-xs font-medium shrink-0">
                      {participant.left_at_iso
                        ? formatDuration(
                            participant.attendance_duration
                          )
                        : 'Not recorded'}
                    </span>

                  </div>
                ))}

              </div>

            )}

          </div>
        </>

      )}

      {/* Close button */}
      <button
        type="button"
        onClick={onClose}
        className="w-full bg-neutral-900
          hover:bg-neutral-700 text-white
          rounded-xl py-3 mt-5 text-sm font-medium"
      >
        Done
      </button>

    </dialog>
  )
}

export default MeetingDetailsModal