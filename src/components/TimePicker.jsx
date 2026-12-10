import { useLayoutEffect, useRef } from 'react'
import { Clock } from 'lucide-react'

const hours = Array.from(
  { length: 12 },
  (_, i) => i + 1
)

const minutes = Array.from(
  { length: 60 },
  (_, i) => i
)

const periods = ['AM', 'PM']

const ITEM_HEIGHT = 28

const pad = (value) =>
  String(value).padStart(2, '0')

function WheelColumn({
  label,
  options,
  value,
  onChange,
  disabled,
}) {
  const wheelRef = useRef(null)

  const initialIndex = useRef(
    options.indexOf(value)
  )

  useLayoutEffect(() => {
    wheelRef.current.scrollTop =
      initialIndex.current * ITEM_HEIGHT
  }, [])

  const selectValue = (index) => {
    if (disabled) return

    const nextIndex = Math.max(
      0,
      Math.min(index, options.length - 1)
    )

    wheelRef.current.scrollTop =
      nextIndex * ITEM_HEIGHT

    onChange(options[nextIndex])
  }

  const handleScroll = (e) => {
    if (disabled) return

    const index = Math.max(
      0,
      Math.min(
        Math.round(
          e.currentTarget.scrollTop / ITEM_HEIGHT
        ),
        options.length - 1
      )
    )

    if (options[index] !== value) {
      onChange(options[index])
    }
  }

  return (
    <div className="min-w-0">

      <p className="text-[11px] text-neutral-500 text-center mb-1">
        {label}
      </p>

      <div
        ref={wheelRef}
        onScroll={handleScroll}
        tabIndex={disabled ? -1 : 0}
        aria-label={`Select ${label}`}
        onKeyDown={(e) => {
          const index = options.indexOf(value)

          if (e.key === 'ArrowUp') {
            e.preventDefault()
            selectValue(index - 1)
          }

          if (e.key === 'ArrowDown') {
            e.preventDefault()
            selectValue(index + 1)
          }
        }}
        className={`h-[84px]
          snap-y snap-mandatory overscroll-contain
          bg-neutral-100 rounded-lg
          outline-none focus:ring-1
          focus:ring-neutral-400
          [scrollbar-width:none]
          [&::-webkit-scrollbar]:hidden
          ${
            disabled
              ? 'overflow-hidden opacity-50'
              : 'overflow-y-auto'
          }`}
      >

        <div className="h-7" />

        {options.map((option, index) => (
          <button
            key={option}
            type="button"
            disabled={disabled}
            tabIndex={-1}
            aria-pressed={value === option}
            onClick={() => selectValue(index)}
            className={`block w-full h-7
              snap-center rounded-md
              text-center font-medium text-sm
              transition-colors ${
                value === option
                  ? 'bg-neutral-900 text-white'
                  : 'text-neutral-400 hover:text-neutral-900'
              }`}
          >
            {typeof option === 'number'
              ? pad(option)
              : option}
          </button>
        ))}

        <div className="h-7" />

      </div>

    </div>
  )
}

function TimePicker({
  value,
  setTime,
  disabled = false,
}) {
  const [hour24, minute] = value
    .split(':')
    .map(Number)

  const hour = hour24 % 12 || 12

  const period = hour24 >= 12 ? 'PM' : 'AM'

  const updateTime = (field, nextValue) => {
    setTime((previous) => {
      const [h, m] = previous.split(':').map(Number)

      let nextHour = h % 12 || 12
      let nextMinute = m
      let nextPeriod = h >= 12 ? 'PM' : 'AM'

      if (field === 'hour') nextHour = nextValue
      if (field === 'minute') nextMinute = nextValue
      if (field === 'period') nextPeriod = nextValue

      const nextHour24 =
        (nextHour % 12) +
        (nextPeriod === 'PM' ? 12 : 0)

      return `${pad(nextHour24)}:${pad(nextMinute)}`
    })
  }

  return (
    <div className="border border-neutral-200 rounded-xl p-2.5">

      {/* Selected time */}
      <div className="flex items-center justify-center gap-2 mb-2">

        <Clock
          size={16}
          className="text-neutral-500"
        />

        <span className="text-lg font-semibold tracking-tight tabular-nums">
          {pad(hour)}:{pad(minute)} {period}
        </span>

      </div>

      {/* Scrolling wheels */}
      <div className="grid grid-cols-3 gap-2">

        <WheelColumn
          label="Hour"
          options={hours}
          value={hour}
          disabled={disabled}
          onChange={(v) => updateTime('hour', v)}
        />

        <WheelColumn
          label="Minute"
          options={minutes}
          value={minute}
          disabled={disabled}
          onChange={(v) => updateTime('minute', v)}
        />

        <WheelColumn
          label="AM / PM"
          options={periods}
          value={period}
          disabled={disabled}
          onChange={(v) => updateTime('period', v)}
        />

      </div>

    </div>
  )
}

export default TimePicker