import { useTrackToggle } from '@livekit/components-react'
import { LoaderCircle } from 'lucide-react'

function MediaControl({
  source,
  activeIcon: ActiveIcon,
  inactiveIcon: InactiveIcon,
  label,
}) {
  const { buttonProps, enabled, pending } = useTrackToggle({
    source,
  })

  const Icon = enabled ? ActiveIcon : InactiveIcon

  return (
    <button
      {...buttonProps}
      type="button"
      disabled={pending}
      aria-label={`Toggle ${label}`}
      title={`${enabled ? 'Turn off' : 'Turn on'} ${label}`}
      className={`w-12 h-12 sm:w-14 sm:h-14
        flex items-center justify-center
        rounded-full transition-all duration-200
        disabled:opacity-50 disabled:cursor-wait
        ${
          enabled
            ? 'bg-white text-neutral-900 hover:bg-neutral-200'
            : 'bg-neutral-800 text-white hover:bg-neutral-700'
        }`}
    >
      {pending ? (
        <LoaderCircle
          size={22}
          className="animate-spin"
        />
      ) : (
        <Icon size={22} strokeWidth={1.8} />
      )}
    </button>
  )
}

export default MediaControl