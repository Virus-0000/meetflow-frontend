import { useState } from 'react'
import MediaControl from './MediaControl'
import MeetingTimer from './MeetingTimer'
import { Info } from 'lucide-react'
import MeetingInfo from './MeetingInfo'
import MeetingLayout from './MeetingLayout'
import LeaveMeetingControl from './LeaveMeetingControl'


import {
  useTracks,
  useParticipants,
  useConnectionState,
  RoomAudioRenderer,
  StartAudio,
  Chat,
} from '@livekit/components-react'

import { Track } from 'livekit-client'

import {
  Users,
  MessageSquare,
  X,
  Mic,
  MicOff,
  Video,
  VideoOff,
  MonitorUp,
  MonitorOff,
} from 'lucide-react'

function MeetingStage({
  meetingTitle,
  meetingCode,
  timer,
  isHost,
}) {
  const [panel, setPanel] = useState(null)

  const participants = useParticipants()
  const connectionState = useConnectionState()

  const tracks = useTracks(
    [
      {
        source: Track.Source.Camera,
        withPlaceholder: true,
      },
      {
        source: Track.Source.ScreenShare,
        withPlaceholder: false,
      },
    ],
    {
      onlySubscribed: false,
    }
  )

  const togglePanel = (name) => {
    setPanel((current) =>
      current === name ? null : name
    )
  }

  return (
    <div className="h-full flex flex-col bg-neutral-950 text-white">

      {/* Incoming audio */}
      <RoomAudioRenderer />

     {/* Meeting information */}
<div className="shrink-0 flex items-center justify-between px-5 py-3">

  <div className="flex items-center gap-4">

    {/* Connection status */}
    <div className="flex items-center gap-2">

      <span
        className={`w-2 h-2 rounded-full ${
          connectionState === 'connected'
            ? 'bg-green-500'
            : 'bg-yellow-500'
        }`}
      />

      <span className="text-xs text-neutral-400 capitalize">
        {connectionState}
      </span>

    </div>

    <div className="h-4 w-px bg-neutral-700" />

    {/* Meeting timer */}
    <MeetingTimer
  connected={connectionState === 'connected'}
  initialElapsedMs={timer.initialElapsedMs}
  referenceMs={timer.referenceMs}
/>

  </div>

  {/* Participant count */}
  <div className="flex items-center gap-2 text-sm text-neutral-400">

    <Users size={16} />

    {participants.length}{' '}
    {participants.length === 1
      ? 'participant'
      : 'participants'}

  </div>

</div>

      {/* Main meeting area */}
      <div className="flex flex-col md:flex-row flex-1 min-h-0 gap-3 px-3">

        {/* Participant grid */}
        <div className="flex-1 min-w-0 min-h-0 rounded-2xl overflow-hidden">

        <MeetingLayout tracks={tracks} />

        </div>

{/* Meeting details panel */}
{panel === 'info' && (
  <MeetingInfo
    meetingTitle={meetingTitle}
    meetingCode={meetingCode}
    onClose={() => setPanel(null)}
  />
)}

        {/* Participants panel */}
        {panel === 'participants' && (
          <aside className="w-full h-48 md:w-80 md:h-full shrink-0 bg-neutral-900 border border-neutral-800 rounded-2xl flex flex-col overflow-hidden">

            <div className="flex items-center justify-between p-5 border-b border-neutral-800">

              <h2 className="font-semibold">
                Participants ({participants.length})
              </h2>

              <button
                type="button"
                aria-label="Close participants"
                onClick={() => setPanel(null)}
              >
                <X size={20} />
              </button>

            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">

              {participants.map((participant) => (
                <div
                  key={participant.identity}
                  className="flex items-center gap-3"
                >

                  <div className="w-10 h-10 shrink-0 rounded-full bg-neutral-700 flex items-center justify-center font-medium">
                    {(participant.name || 'P')
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div className="min-w-0">

                    <p className="text-sm font-medium truncate">
                      {participant.name || 'Participant'}
                    </p>

                    {participant.isLocal && (
                      <p className="text-xs text-neutral-400">
                        You
                      </p>
                    )}

                  </div>

                </div>
              ))}

            </div>

          </aside>
        )}

        {/* Chat panel stays mounted */}
        <aside
          style={{
            display: panel === 'chat' ? 'flex' : 'none',
          }}
          className="w-full h-64 md:w-80 md:h-full shrink-0 flex-col bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden"
        >

          <div className="flex items-center justify-between p-5 border-b border-neutral-800">

            <h2 className="font-semibold">
              Meeting chat
            </h2>

            <button
              type="button"
              aria-label="Close chat"
              onClick={() => setPanel(null)}
            >
              <X size={20} />
            </button>

          </div>

          <div className="flex-1 min-h-0">
            <Chat style={{ height: '100%' }} />
          </div>

        </aside>

      </div>

      {/* Browser audio permission */}
      <StartAudio label="Enable meeting audio" />

      {/* Bottom controls */}
     {/* Bottom controls */}
<footer className="shrink-0 flex flex-wrap items-center justify-center gap-2 sm:gap-3 px-3 py-5 border-t border-neutral-800">

  {/* Microphone */}
  <MediaControl
    source={Track.Source.Microphone}
    activeIcon={Mic}
    inactiveIcon={MicOff}
    label="microphone"
  />

  {/* Camera */}
  <MediaControl
    source={Track.Source.Camera}
    activeIcon={Video}
    inactiveIcon={VideoOff}
    label="camera"
  />

  {/* Screen sharing */}
  <MediaControl
    source={Track.Source.ScreenShare}
    activeIcon={MonitorUp}
    inactiveIcon={MonitorOff}
    label="screen sharing"
  />

  {/* Chat */}
  <button
    type="button"
    title="Meeting chat"
    aria-label="Toggle meeting chat"
    aria-pressed={panel === 'chat'}
    onClick={() => togglePanel('chat')}
    className={`w-12 h-12 sm:w-14 sm:h-14
      flex items-center justify-center
      rounded-full transition-all duration-200
      ${
        panel === 'chat'
          ? 'bg-white text-neutral-900'
          : 'bg-neutral-800 hover:bg-neutral-700 text-white'
      }`}
  >
    <MessageSquare size={22} strokeWidth={1.8} />
  </button>

  {/* Participants */}
  <button
    type="button"
    title="Participants"
    aria-label="Toggle participants"
    aria-pressed={panel === 'participants'}
    onClick={() => togglePanel('participants')}
    className={`w-12 h-12 sm:w-14 sm:h-14
      flex items-center justify-center
      rounded-full transition-all duration-200
      ${
        panel === 'participants'
          ? 'bg-white text-neutral-900'
          : 'bg-neutral-800 hover:bg-neutral-700 text-white'
      }`}
  >
    <Users size={22} strokeWidth={1.8} />
  </button>

{/* Meeting information */}
<button
  type="button"
  title="Meeting details"
  aria-label="Toggle meeting details"
  aria-pressed={panel === 'info'}
  onClick={() => togglePanel('info')}
  className={`w-12 h-12 sm:w-14 sm:h-14
    flex items-center justify-center
    rounded-full transition-all duration-200
    ${
      panel === 'info'
        ? 'bg-white text-neutral-900'
        : 'bg-neutral-800 hover:bg-neutral-700 text-white'
    }`}
>
  <Info size={22} strokeWidth={1.8} />
</button>

  {/* Leave meeting */}
 <LeaveMeetingControl
  isHost={isHost}
  meetingCode={meetingCode}
/>

</footer>

    </div>
  )
}

export default MeetingStage