import { useEffect, useRef, useState } from 'react'
import TimePicker from './TimePicker'

import {
  CalendarDays,
  X,
  Copy,
  Check,
  Link2,
  LoaderCircle,
} from 'lucide-react'

import { scheduleMeeting } from '../services/meetingService'

function ScheduleMeetingModal({ onClose }) {
  const dialogRef = useRef(null)

  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('09:00')
  const [description, setDescription] = useState('')
  const [meeting, setMeeting] = useState(null)
  const [scheduledDate, setScheduledDate] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(null)

  const timezone =
    Intl.DateTimeFormat().resolvedOptions().timeZone

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog.open) {
      dialog.showModal()
    }

    return () => {
      if (dialog.open) dialog.close()
    }
  }, [])

  const handleSchedule = async (e) => {
    e.preventDefault()

    if (loading) return

    setError('')

    if (!title.trim() || !date || !time) {
      setError('Please fill all required fields.')
      return
    }

    const selectedTime = new Date(`${date}T${time}`)

    if (Number.isNaN(selectedTime.getTime())) {
      setError('Please select a valid date and time.')
      return
    }

    if (selectedTime.getTime() <= Date.now()) {
      setError('Please select a future date and time.')
      return
    }

    setLoading(true)

    try {
      const data = await scheduleMeeting(
        title.trim(),
        selectedTime.toISOString(),
        description.trim()
      )

      setScheduledDate(selectedTime)
      setMeeting(data)

    } catch {
      setError('Unable to schedule meeting. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = async (value, type) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(type)
      setError('')
    } catch {
      setCopied(null)
      setError('Unable to copy. Please copy manually.')
    }
  }

  const meetingLink = meeting
    ? `${window.location.origin}/meeting/${encodeURIComponent(meeting.meeting_code)}`
    : ''

  const inputClass =
    'w-full rounded-lg border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-neutral-900 disabled:opacity-50'

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="schedule-modal-title"
      onCancel={(e) => {
        e.preventDefault()
        if (!loading) onClose()
      }}
      className="fixed inset-0 m-auto
        w-[calc(100%-2rem)] max-w-md
        max-h-[90dvh] overflow-y-auto
        rounded-2xl bg-white p-5 text-neutral-900
        shadow-xl backdrop:bg-black/40"
    >

      {/* Header */}
      <div className="flex items-center justify-between mb-4">

        <div className="bg-neutral-900 text-white p-2.5 rounded-xl">
          <CalendarDays size={20} />
        </div>

        <button
          type="button"
          aria-label="Close modal"
          onClick={onClose}
          disabled={loading}
          className="text-neutral-400 hover:text-neutral-900"
        >
          <X size={20} />
        </button>

      </div>

      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="mb-3 rounded-lg border border-red-200
            bg-red-50 p-2.5 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {!meeting ? (
        <>
          <h2
            id="schedule-modal-title"
            className="text-xl font-semibold tracking-tight"
          >
            Schedule a meeting
          </h2>

          <p className="text-sm text-neutral-500 mt-1 mb-4">
            Plan your next conversation.
          </p>

          <form
            onSubmit={handleSchedule}
            className="space-y-3"
          >

            {/* Meeting title */}
            <div>
              <label
                htmlFor="schedule-title"
                className="block text-sm font-medium mb-1.5"
              >
                Meeting title
              </label>

              <input
                id="schedule-title"
                type="text"
                placeholder="Team discussion"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={140}
                required
                disabled={loading}
                className={inputClass}
              />
            </div>

            {/* Meeting date */}
            <div>
              <label
                htmlFor="schedule-date"
                className="block text-sm font-medium mb-1.5"
              >
                Date
              </label>

              <input
                id="schedule-date"
                type="date"
                value={date}
                onInput={(e) => setDate(e.target.value)}
                onChange={(e) => setDate(e.target.value)}
                required
                disabled={loading}
                className={inputClass}
              />
            </div>

            {/* Custom meeting time */}
            <div>
              <p className="text-sm font-medium mb-1.5">
                Time
              </p>

              <TimePicker
                value={time}
                setTime={setTime}
                disabled={loading}
              />
            </div>

            {/* Timezone */}
            <p className="text-[11px] text-neutral-500">
              Timezone: {timezone}
            </p>

            {/* Description */}
            <div>
              <label
                htmlFor="schedule-description"
                className="block text-sm font-medium mb-1.5"
              >
                Description (optional)
              </label>

              <textarea
                id="schedule-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What's this meeting about?"
                rows={2}
                disabled={loading}
                className={`${inputClass} resize-none`}
              />
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center
                justify-center gap-2 bg-neutral-900
                hover:bg-neutral-700 text-white
                py-3 rounded-xl text-sm font-medium
                transition-colors disabled:opacity-50"
            >

              {loading ? (
                <>
                  <LoaderCircle
                    size={16}
                    className="animate-spin"
                  />
                  Scheduling...
                </>
              ) : (
                <>
                  <CalendarDays size={16} />
                  Schedule meeting
                </>
              )}

            </button>

          </form>
        </>

      ) : (

        <>
          {/* Success screen */}
          <h2
            id="schedule-modal-title"
            className="text-xl font-semibold tracking-tight"
          >
            Meeting scheduled.
          </h2>

          <p className="text-sm text-neutral-500 mt-1 mb-4">
            {meeting.meeting_title}
          </p>

          <div className="bg-neutral-100 rounded-xl p-3 mb-4 space-y-3">

            {/* Scheduled date */}
            <div>
              <p className="text-[11px] uppercase tracking-widest
                text-neutral-500 mb-1.5">
                Scheduled for
              </p>

              <p className="text-sm font-semibold">
                {scheduledDate?.toLocaleString(
                  'en-IN',
                  {
                    dateStyle: 'full',
                    timeStyle: 'short',
                  }
                )}
              </p>
            </div>

            {/* Meeting code */}
            <div className="border-t border-neutral-200 pt-3">

              <p className="text-[11px] uppercase tracking-widest
                text-neutral-500 mb-1.5">
                Meeting code
              </p>

              <div className="flex items-center justify-between">

                <span className="font-mono text-base font-semibold select-all">
                  {meeting.meeting_code}
                </span>

                <button
                  type="button"
                  aria-label="Copy meeting code"
                  onClick={() =>
                    handleCopy(meeting.meeting_code, 'code')
                  }
                  className="p-1.5 rounded-lg hover:bg-neutral-200"
                >
                  {copied === 'code' ? (
                    <Check
                      size={16}
                      className="text-green-600"
                    />
                  ) : (
                    <Copy size={16} />
                  )}
                </button>

              </div>

            </div>

          </div>

          {/* Invitation link */}
          <input
            type="text"
            aria-label="Invitation link"
            value={meetingLink}
            readOnly
            onFocus={(e) => e.target.select()}
            className={`${inputClass} mb-2`}
          />

          <button
            type="button"
            onClick={() => handleCopy(meetingLink, 'link')}
            className="w-full flex items-center
              justify-center gap-2 border
              border-neutral-200 hover:bg-neutral-100
              rounded-lg py-2.5 text-sm font-medium mb-2"
          >
            {copied === 'link' ? (
              <>
                <Check size={16} />
                Link copied
              </>
            ) : (
              <>
                <Link2 size={16} />
                Copy invitation link
              </>
            )}
          </button>

          {/* Done button */}
          <button
            type="button"
            onClick={onClose}
            className="w-full bg-neutral-900
              hover:bg-neutral-700 text-white
              py-3 rounded-xl text-sm font-medium"
          >
            Done
          </button>

        </>

      )}

    </dialog>
  )
}

export default ScheduleMeetingModal