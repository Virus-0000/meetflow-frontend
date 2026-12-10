import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'

import {
  useNavigate,
  useParams,
} from 'react-router-dom'

import {
  Video,
  ArrowLeft,
  Clock,
  ShieldCheck,
  LoaderCircle,
  CircleAlert,
} from 'lucide-react'

import { PreJoin } from '@livekit/components-react'

import '@livekit/components-styles'
import './MeetingEntry.css'

import MeetingRoom from './MeetingRoom'

import { useAuth } from '../context/AuthContext'

import {
  joinMeeting,
} from '../services/meetingService'

import {
  requestAdmission,
  getAdmissionStatus,
  withdrawAdmission,
} from '../services/admissionService'

const validateChoices = () => true

function MeetingEntryContent({ meetingCode }) {
  const navigate = useNavigate()
  const { user } = useAuth()

  const [meeting, setMeeting] = useState(null)
  const [choices, setChoices] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [entered, setEntered] = useState(false)
  const [waiting, setWaiting] = useState(false)
  const [error, setError] = useState('')
  const [mediaError, setMediaError] = useState('')
  const [reload, setReload] = useState(0)

  const busyRef = useRef(false)

  // Retrieve meeting information
  useEffect(() => {
    let cancelled = false

    const fetchMeeting = async () => {
      setLoading(true)
      setError('')

      try {
        const data = await joinMeeting(meetingCode)

        if (!cancelled) {
          setMeeting(data)
        }
      } catch {
        if (!cancelled) {
          setMeeting(null)
          setError('Meeting is unavailable or invalid.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchMeeting()

    return () => {
      cancelled = true
    }
  }, [meetingCode, reload])

  // Handle media device errors
  const handleMediaError = useCallback((err) => {
    console.error('Media device error:', err.name)

    setMediaError(
      'Unable to access a media device. Check browser permissions or turn the device off.'
    )
  }, [])

  // Start meeting or request admission
  const handleJoin = async (values) => {
    if (busyRef.current || !meeting) return

    if (
      meeting.is_host &&
      meeting.status === 'Scheduled' &&
      !meeting.can_start
    ) {
      setError(
        'The scheduled meeting time has not arrived yet.'
      )
      return
    }

    busyRef.current = true

    setError('')
    setSubmitting(true)
    setChoices(values)

    try {
      if (meeting.is_host) {
        setEntered(true)
        return
      }

      const data = await requestAdmission(meetingCode)

      if (data.status === 'Admitted') {
        setEntered(true)

      } else if (data.status === 'Denied') {
        setError(
          'The host has declined your request to join.'
        )

      } else {
        setWaiting(true)
      }

    } catch {
      setError('Unable to join meeting. Please try again.')
    } finally {
      busyRef.current = false
      setSubmitting(false)
    }
  }

  // Poll waiting-room status
  useEffect(() => {
    if (!waiting) return

    let cancelled = false
    let timeout

    const checkStatus = async () => {
      try {
        const data = await getAdmissionStatus(meetingCode)

        if (cancelled) return

        setError('')

        if (data.status === 'Admitted') {
          setWaiting(false)
          setEntered(true)
          return
        }

        if (data.status === 'Denied') {
          setWaiting(false)
          setError('The host has declined your request.')
          return
        }

        if (data.status === 'Closed') {
          setWaiting(false)
          setMeeting(null)
          setError('This meeting is no longer available.')
          return
        }

        if (data.status !== 'Pending') {
          setWaiting(false)
          setError('Your request is no longer pending.')
          return
        }

      } catch {
        if (!cancelled) {
          setError('Connection interrupted. Retrying...')
        }
      }

      if (!cancelled) {
        timeout = setTimeout(checkStatus, 3000)
      }
    }

    checkStatus()

    return () => {
      cancelled = true
      clearTimeout(timeout)
    }
  }, [waiting, meetingCode])

  // Cancel waiting request
  const handleWithdraw = async () => {
    if (busyRef.current) return

    busyRef.current = true
    setSubmitting(true)

    try {
      await withdrawAdmission(meetingCode)

      setWaiting(false)
      navigate('/dashboard', { replace: true })

    } catch {
      setError('Unable to cancel your request.')
    } finally {
      busyRef.current = false
      setSubmitting(false)
    }
  }

  // Enter our existing meeting room
  if (entered && choices) {
    return (
      <MeetingRoom
        initialMedia={choices}
      />
    )
  }

  return (
    <div
      data-lk-theme="default"
      className="min-h-screen bg-[#0a0a0a] text-white
        flex flex-col"
    >

      {/* Header */}
      <header className="h-20 px-6 md:px-10
        flex items-center justify-between
        border-b border-white/10">

        <div className="flex items-center gap-3">

          <Video size={24} />

          <span className="text-xl font-semibold tracking-tight">
            meetflow.
          </span>

        </div>

        {!waiting && (
          <button
            type="button"
            disabled={submitting}
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2
              text-sm text-neutral-400 hover:text-white
              disabled:opacity-50"
          >
            <ArrowLeft size={17} />
            Dashboard
          </button>
        )}

      </header>

      <main className="flex-1 flex items-center
        justify-center p-6 md:p-10">

        {loading ? (

          <LoaderCircle
            size={30}
            className="animate-spin text-neutral-500"
          />

        ) : waiting ? (

          /* Waiting room */
          <div className="w-full max-w-md text-center">

            <div className="w-20 h-20 mx-auto
              rounded-full bg-neutral-900 flex
              items-center justify-center mb-6">

              <Clock
                size={34}
                className="text-neutral-400"
              />

            </div>

            <h1 className="text-3xl font-semibold tracking-tight">
              Waiting for the host
            </h1>

            <p className="text-neutral-400 mt-3 text-sm">
              Your request to join has been sent.
              You will enter automatically when approved.
            </p>

            <div className="bg-neutral-900
              border border-white/10
              rounded-xl p-4 mt-6">

              <p className="font-medium">
                {meeting?.meeting_title}
              </p>

              <p className="font-mono text-xs text-neutral-500 mt-2">
                {meetingCode}
              </p>

            </div>

            <div className="flex items-center
              justify-center gap-2 mt-5
              text-sm text-neutral-500">

              <LoaderCircle
                size={16}
                className="animate-spin"
              />

              Waiting for approval...

            </div>

            {error && (
              <p className="text-sm text-red-400 mt-4">
                {error}
              </p>
            )}

            <button
              type="button"
              disabled={submitting}
              onClick={handleWithdraw}
              className="border border-white/10
                rounded-xl px-5 py-3
                text-sm mt-7 hover:bg-neutral-900
                disabled:opacity-50"
            >
              Cancel request
            </button>

          </div>

        ) : !meeting ? (

          /* Unavailable meeting */
          <div className="text-center">

            <CircleAlert
              size={40}
              className="mx-auto text-neutral-500 mb-5"
            />

            <h2 className="text-xl font-semibold">
              Unable to join meeting
            </h2>

            <p className="text-neutral-400 text-sm mt-2">
              {error}
            </p>

            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="bg-white text-black
                px-5 py-3 rounded-xl
                text-sm font-medium mt-6"
            >
              Back to dashboard
            </button>

          </div>

        ) : submitting ? (

          <div className="flex flex-col items-center gap-4">

            <LoaderCircle
              size={30}
              className="animate-spin text-neutral-500"
            />

            <p className="text-sm text-neutral-400">
              Preparing your meeting...
            </p>

          </div>

        ) : (

          /* Pre-join screen */
          <div className="w-full max-w-5xl grid
            lg:grid-cols-[1.3fr_1fr]
            gap-10 items-center">

            <div className="meetflow-prejoin">

              <PreJoin
                defaults={choices || {
                  username: user || 'Participant',
                  audioEnabled: false,
                  videoEnabled: false,
                  audioDeviceId: '',
                  videoDeviceId: '',
                }}
                persistUserChoices={false}
                onValidate={validateChoices}
                onError={handleMediaError}
                onSubmit={handleJoin}
                joinLabel={
                  meeting.is_host
                    ? 'Enter meeting'
                    : 'Ask to join'
                }
                micLabel="Microphone"
                camLabel="Camera"
              />

              {mediaError && (
                <p className="text-xs text-neutral-400 mt-3">
                  {mediaError}
                </p>
              )}

            </div>

            <div className="text-center lg:text-left">

              <div className="inline-flex items-center gap-2
                text-xs text-neutral-400
                bg-neutral-900 px-3 py-2 rounded-lg mb-5">

                <ShieldCheck size={16} />
                Secure meeting

              </div>

              <h1 className="text-3xl md:text-4xl
                font-semibold tracking-tight">

                Ready to join?

              </h1>

              <h2 className="text-lg font-medium mt-5 break-words">
                {meeting.meeting_title}
              </h2>

              <p className="text-neutral-500
                text-sm font-mono mt-2">

                {meetingCode}

              </p>

              <p className="text-neutral-400
                text-sm leading-relaxed mt-5">

                {meeting.is_host
                  ? 'Check your camera and microphone before entering your meeting.'
                  : 'The host will need to approve your request before you can enter.'}

              </p>

              {meeting.is_host &&
                meeting.status === 'Scheduled' &&
                !meeting.can_start && (

                  <div className="mt-4">

                    <p className="text-sm text-amber-400">
                      Scheduled meeting time has not arrived.
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        setReload((previous) => previous + 1)
                      }
                      className="text-sm underline mt-2"
                    >
                      Check again
                    </button>

                  </div>

                )}

              {error && (
                <div
                  role="alert"
                  className="bg-red-950/50
                    border border-red-900/50
                    text-red-400 text-sm
                    rounded-xl p-3 mt-5"
                >
                  {error}
                </div>
              )}

            </div>

          </div>

        )}

      </main>

      <footer className="text-center
        text-xs text-neutral-600 p-5">

        Your camera preview stays on your device
        until you enter the meeting.

      </footer>

    </div>
  )
}

function MeetingEntry() {
  const { meetingCode } = useParams()

  return (
    <MeetingEntryContent
      key={meetingCode}
      meetingCode={meetingCode}
    />
  )
}

export default MeetingEntry