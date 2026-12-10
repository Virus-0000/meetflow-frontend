import { useEffect, useState } from 'react'
import { Clock } from 'lucide-react'

function MeetingTimer({
  connected,
  initialElapsedMs,
  referenceMs,
}) {
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    if (!connected) return

    const updateTimer = () => {
      const elapsedMs =
        initialElapsedMs +
        (performance.now() - referenceMs)

      setSeconds(
        Math.max(0, Math.floor(elapsedMs / 1000))
      )
    }

    updateTimer()

    const interval = setInterval(updateTimer, 1000)

    return () => clearInterval(interval)

  }, [connected, initialElapsedMs, referenceMs])

  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const remainingSeconds = seconds % 60

  const formattedTime = [
    hours,
    minutes,
    remainingSeconds,
  ]
    .map((value) => String(value).padStart(2, '0'))
    .join(':')

  return (
    <div className="flex items-center gap-2 text-sm text-neutral-400">

      <Clock size={16} strokeWidth={1.7} />

      <span className="font-mono tabular-nums">
        {formattedTime}
      </span>

    </div>
  )
}

export default MeetingTimer