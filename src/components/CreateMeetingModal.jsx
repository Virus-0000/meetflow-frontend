import { useEffect, useRef, useState } from 'react'
import {
  Video,
  X,
  Copy,
  Check,
  ArrowRight,
  LoaderCircle,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { createMeeting } from '../services/meetingService'

function CreateMeetingModal({ onClose }) {
   const navigate = useNavigate()
   const dialogRef = useRef(null)

  const [title, setTitle] = useState('Instant Meeting')
  const [description, setDescription] = useState('')
  const [meeting, setMeeting] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog.open) {
      dialog.showModal()
    }

    return () => {
      if (dialog.open) dialog.close()
    }
  }, [])

  const handleCreate = async (e) => {
    e.preventDefault()

    if (loading || !title.trim()) return

    setLoading(true)
    setError('')

    try {
      const data = await createMeeting(
        title.trim(),
        description.trim()
      )

      setMeeting(data)
    } catch {
      setError('Unable to create meeting. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(meeting.meeting_code)
      setCopied(true)
      setError('')
    } catch {
      setError('Unable to copy. Please copy the code manually.')
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="meeting-modal-title"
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
          className="text-neutral-400 hover:text-neutral-900 disabled:opacity-50"
        >
          <X size={22} />
        </button>

      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {!meeting ? (

        <>
          <h2
            id="meeting-modal-title"
            className="text-2xl font-semibold tracking-tight"
          >
            Create a meeting
          </h2>

          <p className="text-sm text-neutral-500 mt-2 mb-6">
            Start a conversation with your team.
          </p>

          <form
            onSubmit={handleCreate}
            className="space-y-5"
          >

            <div>
              <label
                htmlFor="meeting-title"
                className="block text-sm font-medium mb-2"
              >
                Meeting title
              </label>

              <input
                id="meeting-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={140}
                required
                disabled={loading}
                className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm outline-none focus:border-neutral-900"
              />
            </div>

            <div>
              <label
                htmlFor="meeting-description"
                className="block text-sm font-medium mb-2"
              >
                Description (optional)
              </label>

              <textarea
                id="meeting-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What's this meeting about?"
                rows={3}
                disabled={loading}
                className="w-full resize-none rounded-xl border border-neutral-200 px-4 py-3 text-sm outline-none focus:border-neutral-900"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !title.trim()}
              className="w-full flex items-center justify-center gap-2 bg-neutral-900 hover:bg-neutral-700 text-white py-3.5 rounded-xl text-sm font-medium transition-colors disabled:opacity-50"
            >
              {loading ? (
                <>
                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />
                  Creating meeting...
                </>
              ) : (
                <>
                  Create meeting
                  <ArrowRight size={18} />
                </>
              )}
            </button>

          </form>
        </>

      ) : (

        <>
          <h2
            id="meeting-modal-title"
            className="text-2xl font-semibold tracking-tight"
          >
            Your meeting is ready.
          </h2>

          <p className="text-sm text-neutral-500 mt-2 mb-6">
            {meeting.meeting_title}
          </p>

          <div className="bg-neutral-100 rounded-xl p-4 mb-5">

            <p className="text-xs uppercase tracking-widest text-neutral-500 mb-2">
              Meeting code
            </p>

            <div className="flex items-center justify-between gap-3">

              <span className="text-xl font-semibold tracking-wide select-all">
                {meeting.meeting_code}
              </span>

              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy meeting code"
                className="p-2 rounded-lg hover:bg-neutral-200"
              >
                {copied ? (
                  <Check size={20} className="text-green-600" />
                ) : (
                  <Copy size={20} />
                )}
              </button>

            </div>

            {copied && (
              <p className="text-xs text-green-600 mt-2">
                Copied to clipboard
              </p>
            )}

          </div>

        <button
  type="button"
  onClick={() =>
    navigate(`/meeting/${meeting.meeting_code}`)
  }
  className="w-full flex items-center justify-center gap-2 bg-neutral-900 hover:bg-neutral-700 text-white py-3.5 rounded-xl text-sm font-medium"
>
  <Video size={18} />
  Start meeting
</button>

        </>

      )}

    </dialog>
  )
}

export default CreateMeetingModal