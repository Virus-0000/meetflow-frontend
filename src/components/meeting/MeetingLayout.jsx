import { useEffect, useState } from 'react'

import {
  GridLayout,
  TrackRefContext,
} from '@livekit/components-react'

import CustomParticipantTile from './CustomParticipantTile'

// Generate a unique identifier for each tile
const getTrackKey = (trackRef) =>
  `${trackRef.participant.identity}-${trackRef.source}`

function MeetingLayout({ tracks }) {
  const [focusedKey, setFocusedKey] = useState(null)

  // Find the currently focused track
  const focusedTrack = tracks.find(
    (track) => getTrackKey(track) === focusedKey
  )

  // Retrieve the remaining tracks
  const remainingTracks = tracks.filter(
    (track) => getTrackKey(track) !== focusedKey
  )

  // Return to grid mode if focused track disappears
  useEffect(() => {
    if (focusedKey && !focusedTrack) {
      setFocusedKey(null)
    }
  }, [focusedKey, focusedTrack])

  // Toggle between focus and grid mode
  const toggleFocus = (trackRef) => {
    const key = getTrackKey(trackRef)

    setFocusedKey((current) =>
      current === key ? null : key
    )
  }

  // Grid mode
  if (!focusedTrack) {
    return (
      <GridLayout
        tracks={tracks}
        style={{ height: '100%' }}
      >
        <CustomParticipantTile
          onToggleFocus={toggleFocus}
        />
      </GridLayout>
    )
  }

  // Focus mode
  return (
    <div className="h-full flex flex-col gap-3">

      {/* Enlarged participant */}
      <div className="flex-1 min-h-0">

        <TrackRefContext.Provider value={focusedTrack}>

          <CustomParticipantTile
            isFocused={true}
            onToggleFocus={toggleFocus}
          />

        </TrackRefContext.Provider>

      </div>

      {/* Remaining participants */}
      {remainingTracks.length > 0 && (
        <div className="shrink-0 flex gap-3 overflow-x-auto pb-2">

          {remainingTracks.map((trackRef) => (

            <div
              key={getTrackKey(trackRef)}
              className="w-44 sm:w-56 h-28 sm:h-36 shrink-0"
            >

              <TrackRefContext.Provider value={trackRef}>

                <CustomParticipantTile
                  onToggleFocus={toggleFocus}
                />

              </TrackRefContext.Provider>

            </div>

          ))}

        </div>
      )}

    </div>
  )
}

export default MeetingLayout