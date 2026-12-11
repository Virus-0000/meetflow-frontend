
import {
  useTrackRefContext,
  useIsSpeaking,
  useIsMuted,
  useParticipantInfo,
  isTrackReference,
  VideoTrack,
} from '@livekit/components-react'

import { Track } from 'livekit-client'

import {
  Mic,
  MicOff,
  MonitorUp,
  AudioLines,
  Maximize2,
  Minimize2,
} from 'lucide-react'

function CustomParticipantTile({
  onToggleFocus,
  isFocused = false,
}) {
  const trackRef = useTrackRefContext()
  const participant = trackRef.participant

  const { name } = useParticipantInfo({ participant })

  const isSpeaking = useIsSpeaking(participant)

  const isVideoMuted = useIsMuted(trackRef)

  const isMicMuted = useIsMuted({
    participant,
    source: Track.Source.Microphone,
  })

  const microphoneOff =
    isMicMuted || !participant.isMicrophoneEnabled

  const displayName = name || 'Participant'

  const isScreenShare =
    trackRef.source === Track.Source.ScreenShare

  const shouldMirror =
    participant.isLocal &&
    trackRef.source === Track.Source.Camera

  const hasVideo =
    isTrackReference(trackRef) && !isVideoMuted

  const initials = displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('')

  return (
    <div
      className={`relative w-full h-full min-h-0
        overflow-hidden rounded-2xl bg-neutral-900
        border-2 transition-colors duration-200
        ${
          isSpeaking
            ? 'border-green-500'
            : 'border-neutral-800'
        }`}
    >
      {/* Camera or screen-sharing video */}
      {hasVideo ? (
        <VideoTrack
          trackRef={trackRef}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: isScreenShare
              ? 'contain'
              : 'cover',
            transform: shouldMirror
              ? 'scaleX(-1)'
              : 'none',
          }}
        />
      ) : (
        /* Avatar placeholder */
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="w-20 h-20 sm:w-28 sm:h-28 rounded-full bg-neutral-800 border border-neutral-700 flex items-center justify-center">
            {isScreenShare ? (
              <MonitorUp size={36} />
            ) : (
              <span className="text-3xl sm:text-4xl font-medium text-neutral-200">
                {initials}
              </span>
            )}
          </div>

          <p className="text-xs text-neutral-500 mt-4">
            {isScreenShare
              ? 'Screen unavailable'
              : 'Camera off'}
          </p>
        </div>
      )}

      {/* Focus mode button */}
      {onToggleFocus && (
        <button
          type="button"
          aria-label={
            isFocused
              ? 'Return to grid view'
              : 'Enlarge participant'
          }
          title={
            isFocused
              ? 'Return to grid view'
              : 'Enlarge participant'
          }
          onClick={() => onToggleFocus(trackRef)}
          className="absolute top-3 right-3 z-10
            w-9 h-9 rounded-lg bg-black/60
            backdrop-blur-md flex items-center
            justify-center text-white
            hover:bg-black/80 transition-colors"
        >
          {isFocused ? (
            <Minimize2 size={18} />
          ) : (
            <Maximize2 size={18} />
          )}
        </button>
      )}

      {/* Speaking indicator */}
      {isSpeaking && (
        <div className="absolute top-3 left-3 flex items-center gap-2 bg-black/60 backdrop-blur-md rounded-full px-3 py-1.5">
          <AudioLines
            size={15}
            className="text-green-400"
          />

          <span className="text-xs text-green-400">
            Speaking
          </span>
        </div>
      )}

      {/* Screen sharing indicator */}
      {isScreenShare && (
        <div className="absolute top-3 right-14 bg-black/60 backdrop-blur-md rounded-lg px-3 py-2 flex items-center gap-2">
          <MonitorUp size={15} />

          <span className="text-xs">
            Presenting
          </span>
        </div>
      )}

      {/* Participant name */}
      <div className="absolute bottom-3 left-3 max-w-[75%] bg-black/60 backdrop-blur-md rounded-lg px-3 py-2">
        <p className="text-sm font-medium text-white truncate">
          {displayName}
          {participant.isLocal && ' (You)'}
        </p>
      </div>

      {/* Microphone status */}
      <div className="absolute bottom-3 right-3 w-9 h-9 bg-black/60 backdrop-blur-md rounded-full flex items-center justify-center">
        {microphoneOff ? (
          <MicOff
            size={18}
            className="text-red-400"
          />
        ) : (
          <Mic
            size={18}
            className="text-white"
          />
        )}
      </div>
    </div>
  )
}

export default CustomParticipantTile
