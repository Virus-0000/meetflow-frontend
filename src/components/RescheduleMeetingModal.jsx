import { useEffect, useRef, useState } from 'react'

import {
  CalendarClock,
  X,
  Check,
  Info,
  LoaderCircle,
} from 'lucide-react'

import TimePicker from './TimePicker'

import {
  rescheduleMeeting,
} from '../services/meetingService'

const pad = (value) =>
  String(value).padStart(2, '0')

// Convert datetime to local date
const getLocalDate = (date) => {
  return `${date.getFullYear()}-${pad(
    date.getMonth() + 1
  )}-${pad(date.getDate())}`
}

// Convert datetime to local time
const getLocalTime = (date) => {
  return `${pad(date.getHours())}:${pad(
    date.getMinutes()
  )}`
}

function RescheduleMeetingModal({
  meeting,
  onClose,
  onSuccess,
}) {
  const dialogRef = useRef(null)

  const existingDate = new Date(
    meeting.scheduled_start_iso
  )

  const [title, setTitle] = useState(
    meeting.meeting_title
  )

  const [date, setDate] = useState(
    getLocalDate(existingDate)
  )

  const [time, setTime] = useState(
    getLocalTime(existingDate)
  )

  const [description, setDescription] = useState(
    meeting.description || ''
  )

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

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

  const handleReschedule = async (e) => {
    e.preventDefault()

    if (loading) return

    setError('')

    if (!title.trim() || !date || !time) {
      setError('Please fill all required fields.')
      return
    }

    const selectedTime = new Date(
      `${date}T${time}`
    )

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
      const updatedMeeting = await rescheduleMeeting(
        meeting.meeting_code,
        title.trim(),
        selectedTime.toISOString(),
        description.trim()
      )

      onSuccess(updatedMeeting)

    } catch {
      setError(
        'Unable to reschedule meeting. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    'w-full rounded-lg border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-neutral-900 disabled:opacity-50'

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="reschedule-modal-title"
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

        <div className="bg-neutral-900 text-white
          p-2.5 rounded-xl">

          <CalendarClock size={20} />

        </div>

        <button
          type="button"
          aria-label="Close modal"
          disabled={loading}
          onClick={onClose}
          className="text-neutral-400 hover:text-neutral-900"
        >
          <X size={20} />
        </button>

      </div>

      <h2
        id="reschedule-modal-title"
        className="text-xl font-semibold tracking-tight"
      >
        Reschedule meeting
      </h2>

      <p className="text-sm text-neutral-500 mt-1 mb-4">
        Update your meeting details.
      </p>

      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="mb-3 rounded-lg border
            border-red-200 bg-red-50
            p-2.5 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <form
        onSubmit={handleReschedule}
        className="space-y-3"
      >

        {/* Meeting title */}
        <div>
          <label
            htmlFor="reschedule-title"
            className="block text-sm font-medium mb-1.5"
          >
            Meeting title
          </label>

          <input
            id="reschedule-title"
            type="text"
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
            htmlFor="reschedule-date"
            className="block text-sm font-medium mb-1.5"
          >
            Date
          </label>

          <input
            id="reschedule-date"
            type="date"
            value={date}
            min={getLocalDate(new Date())}
            onInput={(e) => setDate(e.target.value)}
            onChange={(e) => setDate(e.target.value)}
            required
            disabled={loading}
            className={inputClass}
          />
        </div>

        {/* Custom time picker */}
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
            htmlFor="reschedule-description"
            className="block text-sm font-medium mb-1.5"
          >
            Description (optional)
          </label>

          <textarea
            id="reschedule-description"
            value={description}
            onChange={(e) =>
              setDescription(e.target.value)
            }
            placeholder="What's this meeting about?"
            rows={2}
            disabled={loading}
            className={`${inputClass} resize-none`}
          />
        </div>

        {/* Information */}
        <div className="flex items-start gap-2
          bg-neutral-100 rounded-lg p-3">

          <Info
            size={15}
            className="shrink-0 text-neutral-500 mt-0.5"
          />

          <p className="text-xs text-neutral-500">
            Your meeting code and invitation link
            will remain unchanged.
          </p>

        </div>

        {/* Save button */}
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
              Saving changes...
            </>
          ) : (
            <>
              <Check size={16} />
              Save changes
            </>
          )}

        </button>

      </form>

    </dialog>
  )
}

export default RescheduleMeetingModal