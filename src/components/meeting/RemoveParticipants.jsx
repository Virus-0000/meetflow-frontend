import { useState } from 'react'

import {
  Users,
  UserMinus,
  LoaderCircle,
} from 'lucide-react'

import {
  useRemoteParticipants,
} from '@livekit/components-react'

import {
  removeParticipant,
} from '../../services/admissionService'

function RemoveParticipants({ meetingCode }) {
  const participants = useRemoteParticipants()

  const [selected, setSelected] = useState(null)
  const [removing, setRemoving] = useState(false)
  const [error, setError] = useState('')

  const handleRemove = async () => {
    if (!selected || removing) return

    setRemoving(true)
    setError('')

    try {
      await removeParticipant(
        meetingCode,
        selected.identity
      )

      setSelected(null)

    } catch {
      setError(
        'Unable to remove participant. Please try again.'
      )
    } finally {
      setRemoving(false)
    }
  }

  return (
    <div className="border-t border-neutral-700 mt-4 pt-4">

      {/* Header */}
      <div className="flex items-center justify-between mb-4">

        <div className="flex items-center gap-2">

          <Users size={17} />

          <h3 className="text-sm font-semibold text-white">
            Connected participants
          </h3>

        </div>

        <span className="text-xs text-neutral-400">
          {participants.length}
        </span>

      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="bg-red-950/50 text-red-400
            rounded-lg p-3 text-xs mb-3"
        >
          {error}
        </div>
      )}

      {/* Participant list */}
      {participants.length === 0 ? (

        <div className="py-5 text-center">

          <Users
            size={24}
            className="mx-auto text-neutral-600 mb-2"
          />

          <p className="text-xs text-neutral-500">
            No other participants connected.
          </p>

        </div>

      ) : (

        <div className="space-y-2 max-h-[35vh] overflow-y-auto">

          {participants.map((participant) => (
            <div
              key={participant.identity}
              className="flex items-center gap-3
                rounded-xl bg-neutral-800 p-3"
            >

              {/* Avatar */}
              <div className="w-9 h-9 shrink-0
                rounded-full bg-neutral-700 flex
                items-center justify-center
                text-sm font-medium text-white">

                {(participant.name || 'P')
                  .charAt(0)
                  .toUpperCase()}

              </div>

              {/* Name */}
              <div className="flex-1 min-w-0">

                <p className="text-sm font-medium
                  text-white truncate">

                  {participant.name || 'Participant'}

                </p>

                <p className="text-xs text-neutral-400 mt-1">
                  Participant
                </p>

              </div>

              {/* Remove button */}
              <button
                type="button"
                disabled={removing}
                title="Remove participant"
                aria-label={`Remove ${participant.name || 'participant'}`}
                onClick={() => {
                  setError('')
                  setSelected(participant)
                }}
                className="p-2 rounded-lg
                  text-red-400 hover:bg-red-950
                  transition-colors disabled:opacity-50"
              >
                <UserMinus size={17} />
              </button>

            </div>
          ))}

        </div>

      )}

      {/* Confirmation */}
      {selected && (
        <div className="mt-4 border border-red-900/50
          bg-neutral-800 rounded-xl p-3">

          <h4 className="text-sm font-semibold text-white">
            Remove participant?
          </h4>

          <p className="text-xs text-neutral-400 mt-2
            leading-relaxed">

            {selected.name || 'This participant'} will be
            disconnected and blocked from joining again
            through MeetFlow.

          </p>

          <div className="grid grid-cols-2 gap-2 mt-4">

            <button
              type="button"
              disabled={removing}
              onClick={() => setSelected(null)}
              className="border border-neutral-600
                rounded-lg py-2 text-xs text-white
                hover:bg-neutral-700
                disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={removing}
              onClick={handleRemove}
              className="flex items-center justify-center
                gap-2 bg-red-600 hover:bg-red-700
                text-white rounded-lg py-2
                text-xs font-medium disabled:opacity-50"
            >

              {removing ? (
                <>
                  <LoaderCircle
                    size={14}
                    className="animate-spin"
                  />
                  Removing...
                </>
              ) : (
                'Remove'
              )}

            </button>

          </div>

        </div>
      )}

    </div>
  )
}

export default RemoveParticipants