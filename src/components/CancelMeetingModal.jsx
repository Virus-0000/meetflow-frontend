import { useEffect, useRef, useState } from 'react'

import {
  CalendarX,
  X,
  LoaderCircle,
} from 'lucide-react'

import {
  cancelMeeting,
} from '../services/meetingService'

function CancelMeetingModal({
  meeting,
  onClose,
  onSuccess,
}) {
  const dialogRef = useRef(null)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const scheduledDate = new Date(
    meeting.scheduled_start_iso
  )

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog.open) {
      dialog.showModal()
    }

    return () => {
      if (dialog.open) dialog.close()
    }
  }, [])

  const handleCancel = async () => {
    if (loading) return

    setLoading(true)
    setError('')

    try {
      const data = await cancelMeeting(
        meeting.meeting_code
      )

      onSuccess(data)

    } catch {
      setError(
        'Unable to cancel meeting. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cancel-modal-title"
      onCancel={(e) => {
        e.preventDefault()

        if (!loading) onClose()
      }}
      className="fixed inset-0 m-auto
        w-[calc(100%-2rem)] max-w-sm
        max-h-[90dvh] overflow-y-auto
        rounded-2xl bg-white p-5
        text-neutral-900 shadow-xl
        backdrop:bg-black/40"
    >

      {/* Header */}
      <div className="flex items-center justify-between mb-4">

        <div className="bg-red-50 text-red-600
          p-2.5 rounded-xl">

          <CalendarX size={22} />

        </div>

        <button
          type="button"
          aria-label="Close modal"
          onClick={onClose}
          disabled={loading}
          className="text-neutral-400
            hover:text-neutral-900
            disabled:opacity-50"
        >
          <X size={20} />
        </button>

      </div>

      {/* Title */}
      <h2
        id="cancel-modal-title"
        className="text-xl font-semibold tracking-tight"
      >
        Cancel meeting?
      </h2>

      <p className="text-sm text-neutral-500 mt-2 mb-4">
        Are you sure you want to cancel this
        scheduled meeting?
      </p>

      {/* Meeting details */}
      <div className="bg-neutral-100
        rounded-xl p-3 mb-4 space-y-2">

        <h3 className="text-sm font-semibold break-words">
          {meeting.meeting_title}
        </h3>

        <p className="text-xs text-neutral-500">

          {scheduledDate.toLocaleString(
            'en-IN',
            {
              dateStyle: 'medium',
              timeStyle: 'short',
            }
          )}

        </p>

        <p className="text-xs font-mono text-neutral-400">
          {meeting.meeting_code}
        </p>

      </div>

      {/* Warning */}
      <p className="text-xs text-red-600 leading-relaxed mb-4">
        Participants will no longer be able to
        join using the invitation link.
        This action cannot be undone.
      </p>

      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="mb-3 rounded-lg border
            border-red-200 bg-red-50
            p-2.5 text-xs text-red-700"
        >
          {error}
        </div>
      )}

      {/* Action buttons */}
      <div className="grid grid-cols-2 gap-2">

        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="border border-neutral-200
            rounded-lg py-2.5 px-2
            text-sm font-medium
            hover:bg-neutral-100
            transition-colors
            disabled:opacity-50"
        >
          Keep meeting
        </button>

        <button
          type="button"
          onClick={handleCancel}
          disabled={loading}
          className="flex items-center
            justify-center gap-2
            bg-red-600 hover:bg-red-700
            text-white rounded-lg py-2.5 px-2
            text-sm font-medium
            transition-colors
            disabled:opacity-50"
        >

          {loading ? (
            <>
              <LoaderCircle
                size={15}
                className="animate-spin"
              />
              Cancelling...
            </>
          ) : (
            'Cancel meeting'
          )}

        </button>

      </div>

    </dialog>
  )
}

export default CancelMeetingModal