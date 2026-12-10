import { useRef, useState } from 'react'
import { useRoomContext } from '@livekit/components-react'

import {
  PhoneOff,
  LogOut,
  LoaderCircle,
  X,
} from 'lucide-react'

import { endMeeting } from '../../services/meetingService'

function LeaveMeetingControl({
  isHost,
  meetingCode,
}) {
  const room = useRoomContext()
  const dialogRef = useRef(null)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Leave only for the current participant
  const handleLeave = async () => {
    if (loading) return

    setLoading(true)
    setError('')

    try {
      await room.disconnect()
    } catch {
      setError('Unable to leave the meeting.')
    } finally {
      setLoading(false)
    }
  }

  // End meeting for everyone
  const handleEnd = async () => {
    if (!isHost || loading) return

    setLoading(true)
    setError('')

    try {
      await endMeeting(meetingCode)

      await room.disconnect()

    } catch {
      setError('Unable to end the meeting. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Handle the red meeting button
  const handleClick = () => {
    setError('')

    if (isHost) {
      dialogRef.current.showModal()
    } else {
      handleLeave()
    }
  }

  const closeDialog = () => {
    if (!loading) {
      dialogRef.current.close()
    }
  }

  return (
    <>
      {/* Red leave button */}
      <button
        type="button"
        title="Leave meeting"
        aria-label="Leave meeting"
        disabled={loading}
        onClick={handleClick}
        className="w-[76px] h-12 sm:h-14
          rounded-full bg-red-600 hover:bg-red-700
          text-white flex items-center justify-center
          transition-colors disabled:opacity-50"
      >
        {loading ? (
          <LoaderCircle
            size={22}
            className="animate-spin"
          />
        ) : (
          <PhoneOff size={22} />
        )}
      </button>

      {!isHost && error && (
        <p role="alert" className="text-xs text-red-400">
          {error}
        </p>
      )}

      {/* Host-only dialog */}
      {isHost && (
        <dialog
          ref={dialogRef}
          aria-labelledby="leave-meeting-title"
          onCancel={(e) => {
            e.preventDefault()
            closeDialog()
          }}
          className="fixed inset-0 m-auto
            w-[calc(100%-2rem)] max-w-sm
            bg-neutral-900 text-white
            border border-neutral-700
            rounded-2xl p-6
            shadow-2xl backdrop:bg-black/60"
        >

          {/* Header */}
          <div className="flex items-center justify-between mb-5">

            <div className="w-12 h-12 bg-red-500/10
              rounded-xl flex items-center justify-center">
              <PhoneOff
                size={24}
                className="text-red-500"
              />
            </div>

            <button
              type="button"
              aria-label="Close dialog"
              disabled={loading}
              onClick={closeDialog}
              className="text-neutral-400 hover:text-white"
            >
              <X size={22} />
            </button>

          </div>

          <h2
            id="leave-meeting-title"
            className="text-xl font-semibold"
          >
            Leave meeting?
          </h2>

          <p className="text-sm text-neutral-400 mt-2 mb-6">
            You are the host of this meeting.
          </p>

          {error && (
            <p
              role="alert"
              className="bg-red-500/10 text-red-400
                rounded-xl p-3 text-sm mb-4"
            >
              {error}
            </p>
          )}

          <div className="space-y-4">

            {/* Leave only */}
            <div>
              <button
                type="button"
                onClick={handleLeave}
                disabled={loading}
                className="w-full flex items-center
                  justify-center gap-2 bg-neutral-800
                  hover:bg-neutral-700 rounded-xl py-3.5
                  text-sm font-medium disabled:opacity-50"
              >
                <LogOut size={18} />
                Leave meeting
              </button>

              <p className="text-xs text-neutral-500
                text-center mt-2">
                Other participants can continue.
              </p>
            </div>

            {/* End for everyone */}
            <div>
              <button
                type="button"
                onClick={handleEnd}
                disabled={loading}
                className="w-full flex items-center
                  justify-center gap-2 bg-red-600
                  hover:bg-red-700 rounded-xl py-3.5
                  text-sm font-medium disabled:opacity-50"
              >
                {loading ? (
                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />
                ) : (
                  <PhoneOff size={18} />
                )}

                End meeting for everyone
              </button>

              <p className="text-xs text-neutral-500
                text-center mt-2">
                Disconnect all participants.
              </p>
            </div>

          </div>

          <button
            type="button"
            disabled={loading}
            onClick={closeDialog}
            className="w-full mt-5 py-2 text-sm
              text-neutral-400 hover:text-white"
          >
            Cancel
          </button>

        </dialog>
      )}
    </>
  )
}

export default LeaveMeetingControl