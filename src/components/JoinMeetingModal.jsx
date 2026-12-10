import { useEffect, useRef, useState } from 'react'
import {
  Video,
  X,
  ArrowRight,
  LoaderCircle,
  CheckCircle2,
} from 'lucide-react'

import { joinMeeting } from '../services/meetingService'
import { useNavigate } from 'react-router-dom'

function JoinMeetingModal({ onClose }) {
   const navigate = useNavigate()
   
   const dialogRef = useRef(null)

  const [code, setCode] = useState('')
  const [meeting, setMeeting] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog.open) {
      dialog.showModal()
    }

    return () => {
      if (dialog.open) dialog.close()
    }
  }, [])

  const handleJoin = async (e) => {
    e.preventDefault()

    if (!code.trim() || loading) return

    setLoading(true)
    setError('')

    try {
      const data = await joinMeeting(
        code.trim().toLowerCase()
      )

      setMeeting(data)
    } catch {
      setError(
        'Unable to join. Check the meeting code and availability.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="join-modal-title"
      onCancel={(e) => {
        e.preventDefault()
        if (!loading) onClose()
      }}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-7 text-neutral-900 shadow-xl backdrop:bg-black/40"
    >

      {/* Header */}
      <div className="flex items-center justify-between mb-6">

        <div className="bg-neutral-900 text-white p-3 rounded-xl">
          <Video size={24} />
        </div>

        <button
          type="button"
          aria-label="Close modal"
          onClick={onClose}
          disabled={loading}
          className="text-neutral-400 hover:text-neutral-900"
        >
          <X size={22} />
        </button>

      </div>

      {!meeting ? (
        <>
          <h2
            id="join-modal-title"
            className="text-2xl font-semibold tracking-tight"
          >
            Join a meeting
          </h2>

          <p className="text-sm text-neutral-500 mt-2 mb-6">
            Enter the meeting code shared by your host.
          </p>

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <form
            onSubmit={handleJoin}
            className="space-y-5"
          >

            <div>
              <label
                htmlFor="meeting-code"
                className="block text-sm font-medium mb-2"
              >
                Meeting code
              </label>

              <input
                id="meeting-code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="xxxx-xxxx-xxxx"
                autoComplete="off"
                spellCheck={false}
                disabled={loading}
                required
                className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm outline-none focus:border-neutral-900"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !code.trim()}
              className="w-full flex items-center justify-center gap-2 bg-neutral-900 hover:bg-neutral-700 text-white py-3.5 rounded-xl text-sm font-medium transition-colors disabled:opacity-50"
            >
              {loading ? (
                <>
                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />
                  Finding meeting...
                </>
              ) : (
                <>
                  Join meeting
                  <ArrowRight size={18} />
                </>
              )}
            </button>

          </form>
        </>
      ) : (
        <>
          <CheckCircle2
            size={36}
            className="text-green-600 mb-4"
          />

          <h2
            id="join-modal-title"
            className="text-2xl font-semibold tracking-tight"
          >
            Meeting found
          </h2>

          <div className="bg-neutral-100 rounded-xl p-4 my-5">

            <p className="text-lg font-semibold">
              {meeting.meeting_title}
            </p>

            <p className="text-sm text-neutral-500 mt-2">
              Code: {meeting.meeting_code}
            </p>

            <p className="text-sm text-neutral-500 mt-1">
              Role: {meeting.is_host ? 'Host' : 'Participant'}
            </p>

            <p className="text-sm text-neutral-500 mt-1">
              Status: {meeting.status}
            </p>

          </div>

       <button
  type="button"
  onClick={() =>
    navigate(`/meeting/${meeting.meeting_code}`)
  }
  className="w-full flex items-center justify-center gap-2 bg-neutral-900 hover:bg-neutral-700 text-white py-3.5 rounded-xl text-sm font-medium"
>
  <Video size={18} />
  Enter meeting
</button>
        </>
      )}

    </dialog>
  )
}

export default JoinMeetingModal