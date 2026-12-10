import { useCallback, useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Video, LoaderCircle, ArrowLeft } from 'lucide-react'
import MeetingStage from '../components/meeting/MeetingStage'
import { LiveKitRoom } from '@livekit/components-react'
import WaitingRoomPanel from '../components/meeting/WaitingRoomPanel'

import '@livekit/components-styles'

import {
  getLiveKitToken,
  joinMeeting,
  startMeeting,
} from '../services/meetingService'

function MeetingRoom({ initialMedia = {} }) {
  const { meetingCode } = useParams()
  const navigate = useNavigate()

  const [connection, setConnection] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

  const connectToMeeting = async () => {
  setLoading(true)
  setError('')
  setConnection(null)

  try {
    // Validate the meeting
    const meeting = await joinMeeting(meetingCode)

    if (cancelled) return

    // Host starts the meeting
   if (
  meeting.status === 'Created' ||
  meeting.status === 'Scheduled'
) {
  if (!meeting.is_host) {
    setError(
      'The host has not started this meeting yet.'
    )
    return
  }

  if (
    meeting.status === 'Scheduled' &&
    !meeting.can_start
  ) {
    setError(
      'The scheduled meeting time has not arrived yet.'
    )
    return
  }

  await startMeeting(meetingCode)
}

    if (cancelled) return

    // Request LiveKit access token
    const data = await getLiveKitToken(meetingCode)

    if (!cancelled) {
      setConnection({
        ...data,
        timer: {
          initialElapsedMs:
            data.server_now_ms - data.started_at_ms,
          referenceMs: performance.now(),
        },
      })
    }

  } catch {
    if (!cancelled) {
      setError('Unable to connect to this meeting.')
    }
  } finally {
    if (!cancelled) {
      setLoading(false)
    }
  }
}

    connectToMeeting()

    return () => {
      cancelled = true
    }
  }, [meetingCode])

  const handleDisconnect = useCallback(() => {
    navigate('/dashboard', { replace: true })
  }, [navigate])

  const handleError = useCallback(() => {
    setError('Connection failed. Please check your connection.')
  }, [])

  // Loading screen
  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white flex flex-col items-center justify-center">

        <LoaderCircle
          size={35}
          className="animate-spin mb-5"
        />

        <h2 className="text-xl font-semibold">
          Preparing your meeting
        </h2>

        <p className="text-sm text-neutral-400 mt-2">
          Connecting to MeetFlow...
        </p>

      </div>
    )
  }

  // Error screen
  if (!connection) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white flex flex-col items-center justify-center p-6">

        <Video size={40} className="mb-5 text-neutral-500" />

        <h2 className="text-xl font-semibold">
          Unable to join meeting
        </h2>

        <p className="text-sm text-neutral-400 mt-2">
          {error}
        </p>

        <button
          onClick={handleDisconnect}
          className="mt-6 flex items-center gap-2 bg-white text-black px-5 py-3 rounded-xl text-sm font-medium"
        >
          <ArrowLeft size={18} />
          Back to dashboard
        </button>

      </div>
    )
  }

  // Video meeting room
  return (
    <div className="h-dvh flex flex-col bg-neutral-950 text-white">

      {/* Meeting header */}
      <header className="shrink-0 h-16 flex items-center justify-between px-6 border-b border-neutral-800">

        <div className="flex items-center gap-3">
          <Video size={23} />

          <span className="text-xl font-semibold tracking-tight">
            meetflow.
          </span>
        </div>

        <div className="text-right">

          <p className="text-sm font-medium">
            {connection.meeting_title}
          </p>

          <p className="text-xs text-neutral-400">
            {connection.meeting_code}
          </p>

        </div>

      </header>

      {error && (
        <div
          role="alert"
          className="bg-red-950 text-red-200 p-3 text-sm"
        >
          {error}

          <button
            onClick={handleDisconnect}
            className="ml-3 underline"
          >
            Back to dashboard
          </button>
        </div>
      )}

      {/* LiveKit conference */}
      <main className="flex-1 min-h-0">

        <LiveKitRoom
          key={connection.meeting_code}
          serverUrl={connection.server_url}
          token={connection.token}
          connect={true}
         audio={
  initialMedia.audioEnabled
    ? initialMedia.audioDeviceId
      ? { deviceId: initialMedia.audioDeviceId }
      : true
    : false
}

video={
  initialMedia.videoEnabled
    ? initialMedia.videoDeviceId
      ? { deviceId: initialMedia.videoDeviceId }
      : true
    : false
}
          onDisconnected={handleDisconnect}
          onError={handleError}
          data-lk-theme="default"
          style={{ height: '100%' }}
        >

{connection.is_host && (
  <WaitingRoomPanel
    meetingCode={connection.meeting_code}
  />
)}

       <MeetingStage
  meetingTitle={connection.meeting_title}
  meetingCode={connection.meeting_code}
  timer={connection.timer}
  isHost={connection.is_host}
/>


        </LiveKitRoom>

      </main>

    </div>
  )
}

export default MeetingRoom