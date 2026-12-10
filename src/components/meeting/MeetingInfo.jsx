import { useState } from 'react'
import { X, Copy, Check, Link2 } from 'lucide-react'

function MeetingInfo({
  meetingTitle,
  meetingCode,
  onClose,
}) {
  const [copied, setCopied] = useState(null)
  const [error, setError] = useState('')

  const meetingLink =
    `${window.location.origin}/meeting/${encodeURIComponent(meetingCode)}`

  const handleCopy = async (value, type) => {
    setError('')

    try {
      await navigator.clipboard.writeText(value)
      setCopied(type)
    } catch {
      setCopied(null)
      setError('Unable to copy. Please copy manually.')
    }
  }

  return (
    <aside className="w-full h-72 md:w-80 md:h-full shrink-0 bg-neutral-900 border border-neutral-800 rounded-2xl flex flex-col overflow-hidden">

      {/* Header */}
      <div className="flex items-center justify-between p-5 border-b border-neutral-800">

        <h2 className="font-semibold">
          Meeting details
        </h2>

        <button
          type="button"
          aria-label="Close meeting details"
          onClick={onClose}
          className="text-neutral-400 hover:text-white"
        >
          <X size={20} />
        </button>

      </div>

      {/* Meeting information */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6">

        <div>
          <p className="text-xs text-neutral-500 uppercase tracking-widest mb-2">
            Meeting title
          </p>

          <h3 className="text-lg font-semibold break-words">
            {meetingTitle}
          </h3>
        </div>

        {/* Meeting code */}
        <div>

          <p className="text-xs text-neutral-500 uppercase tracking-widest mb-2">
            Meeting code
          </p>

          <div className="flex items-center justify-between gap-2 bg-neutral-800 rounded-xl p-3">

            <span className="font-mono text-sm select-all">
              {meetingCode}
            </span>

            <button
              type="button"
              aria-label="Copy meeting code"
              title="Copy meeting code"
              onClick={() =>
                handleCopy(meetingCode, 'code')
              }
              className="p-2 rounded-lg hover:bg-neutral-700"
            >
              {copied === 'code' ? (
                <Check size={18} className="text-green-500" />
              ) : (
                <Copy size={18} />
              )}
            </button>

          </div>

        </div>

        {/* Invitation link */}
        <div>

          <p className="text-xs text-neutral-500 uppercase tracking-widest mb-2">
            Invitation link
          </p>

          <input
            type="text"
            aria-label="Meeting invitation link"
            value={meetingLink}
            readOnly
            onFocus={(e) => e.target.select()}
            className="w-full bg-neutral-800 text-neutral-300 rounded-xl p-3 text-xs outline-none mb-3"
          />

          <button
            type="button"
            onClick={() =>
              handleCopy(meetingLink, 'link')
            }
            className="w-full flex items-center justify-center gap-2 bg-white hover:bg-neutral-200 text-black rounded-xl py-3 text-sm font-medium transition-colors"
          >

            {copied === 'link' ? (
              <>
                <Check size={18} />
                Link copied
              </>
            ) : (
              <>
                <Link2 size={18} />
                Copy invitation link
              </>
            )}

          </button>

        </div>

        {error && (
          <p role="alert" className="text-sm text-red-400">
            {error}
          </p>
        )}

        <p className="text-xs leading-relaxed text-neutral-500">
          Share the meeting code or invitation link
          with the people you want to invite.
        </p>

      </div>

    </aside>
  )
}

export default MeetingInfo