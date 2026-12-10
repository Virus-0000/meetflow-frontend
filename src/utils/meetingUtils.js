export const formatDuration = (seconds = 0) => {
  const total = Math.max(
    0,
    Math.floor(Number(seconds) || 0)
  )

  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const remainingSeconds = total % 60

  return [
    hours > 0 ? `${hours}h` : '',
    minutes > 0 ? `${minutes}m` : '',
    remainingSeconds > 0 ? `${remainingSeconds}s` : '',
  ].filter(Boolean).join(' ') || '0s'
}

export const formatDateTime = (value) => {
  if (!value) return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}