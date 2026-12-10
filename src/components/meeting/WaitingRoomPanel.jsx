import RemoveParticipants from './RemoveParticipants'
import { useEffect, useState } from 'react'

import {
  Users,
  X,
  Check,
  LoaderCircle,
} from 'lucide-react'

import {
  getWaitingParticipants,
  decideAdmission,
} from '../../services/admissionService'

function WaitingRoomPanel({ meetingCode }) {
  const [requests, setRequests] = useState([])
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(null)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let cancelled = false
    let timeout

    const fetchRequests = async () => {
      try {
        const data = await getWaitingParticipants(
          meetingCode
        )

        if (!cancelled) {
          setRequests(data)
          setError('')
        }

      } catch {
        if (!cancelled) {
          setError('Unable to load waiting participants.')
        }
      }

      if (!cancelled) {
        timeout = setTimeout(fetchRequests, 3000)
      }
    }

    fetchRequests()

    return () => {
      cancelled = true
      clearTimeout(timeout)
    }
  }, [meetingCode, reload])

  const handleDecision = async (requestName, decision) => {
    if (busy) return

    setBusy(requestName)
    setError('')

    try {
      await decideAdmission(
        meetingCode,
        requestName,
        decision
      )

      setRequests((previous) =>
        previous.filter(
          (request) => request.name !== requestName
        )
      )

      setReload((previous) => previous + 1)

    } catch {
      setError('Unable to process this request.')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="fixed top-20 right-4 z-40
      w-fit max-w-[calc(100%-2rem)]">

      {/* Waiting-room button */}
      <div className="flex justify-end">

        <button
          type="button"
          onClick={() => setOpen((previous) => !previous)}
          className="flex items-center gap-2
            bg-neutral-900 border border-neutral-700
            text-white rounded-xl px-4 py-2.5
            text-sm shadow-lg"
        >
          <Users size={17} />

          Manage participants

          {requests.length > 0 && (
            <span className="bg-white text-black
              rounded-full px-2 py-0.5 text-xs font-semibold">

              {requests.length}

            </span>
          )}

        </button>

      </div>

      {/* Waiting-room panel */}
      {open && (
        <div className="mt-2 w-80
          max-w-full bg-[#171717]
          border border-neutral-700
          rounded-2xl shadow-2xl p-4">

          <div className="flex items-center
            justify-between mb-4">

            <h3 className="font-semibold text-white">
              Waiting room
            </h3>

            <button
              type="button"
              aria-label="Close waiting room"
              onClick={() => setOpen(false)}
              className="text-neutral-400 hover:text-white"
            >
              <X size={18} />
            </button>

          </div>

          {error && (
            <p className="text-xs text-red-400 mb-3">
              {error}
            </p>
          )}

          {requests.length === 0 ? (

            <div className="py-8 text-center">

              <Users
                size={28}
                className="mx-auto text-neutral-600 mb-3"
              />

              <p className="text-sm text-neutral-400">
                No participants waiting
              </p>

            </div>

          ) : (

            <div className="space-y-3
              max-h-[50vh] overflow-y-auto">

              {requests.map((request) => (
                <div
                  key={request.name}
                  className="bg-neutral-800 rounded-xl p-3"
                >

                  <div className="flex items-center gap-3">

                    <div className="w-9 h-9 shrink-0
                      bg-neutral-700 rounded-full
                      flex items-center justify-center
                      text-white text-sm font-medium">

                      {request.full_name.charAt(0).toUpperCase()}

                    </div>

                    <div className="min-w-0">

                      <p className="text-sm font-medium
                        text-white break-words">

                        {request.full_name}

                      </p>

                      <p className="text-xs text-neutral-400 mt-1">
                        Requesting to join
                      </p>

                    </div>

                  </div>

                  <div className="flex gap-2 mt-3">

                    <button
                      type="button"
                      disabled={Boolean(busy)}
                      onClick={() =>
                        handleDecision(
                          request.name,
                          'Denied'
                        )
                      }
                      className="flex-1 flex items-center
                        justify-center gap-1.5
                        border border-red-900
                        rounded-lg py-2 text-xs
                        text-red-400 hover:bg-red-950
                        disabled:opacity-50"
                    >
                      <X size={14} />
                      Deny
                    </button>

                    <button
                      type="button"
                      disabled={Boolean(busy)}
                      onClick={() =>
                        handleDecision(
                          request.name,
                          'Admitted'
                        )
                      }
                      className="flex-1 flex items-center
                        justify-center gap-1.5
                        bg-white text-black
                        rounded-lg py-2 text-xs
                        font-medium hover:bg-neutral-200
                        disabled:opacity-50"
                    >

                      {busy === request.name ? (
                        <LoaderCircle
                          size={14}
                          className="animate-spin"
                        />
                      ) : (
                        <Check size={14} />
                      )}

                      Admit

                    </button>

                  </div>

                </div>
              ))}

            </div>

          )}
  {/* Connected participant controls */}
          <RemoveParticipants
            meetingCode={meetingCode}
          />
        </div>
      )}

    </div>
  )
}

export default WaitingRoomPanel