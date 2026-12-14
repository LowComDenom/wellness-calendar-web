import { memo, useMemo } from 'react'

import DayPreview from './DayPreview'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/**
 * Memoized monthly calendar grid card with leading/trailing empty cells aligned to weekdays.
 *
 * @param {object} props - Component props.
 * @param {number} props.year - 4-digit calendar year.
 * @param {string} props.name - Localized month and year heading.
 * @param {number} props.monthIndex - Zero-based month index (`0`–`11`).
 * @param {number} props.startWeekday - Zero-based weekday index (`0` = Sunday) for the 1st of the month.
 * @param {number} props.dayCount - Total number of days in the month.
 * @param {string} props.todayIso - Today's date in `YYYY-MM-DD` format.
 * @param {Record<string, number>} props.noteCounts - Map of `YYYY-MM-DD` date strings to note counts.
 * @param {string | null} props.selectedDate - Currently selected date in `YYYY-MM-DD` format.
 * @param {(date: string) => void} props.onOpenDay - Callback invoked when a day with notes is clicked.
 * @param {(date: string, hasNotes: boolean) => void} props.onAddNote - Callback invoked when the `+` button is clicked.
 * @returns {import('react').JSX.Element} Month card section.
 */
const Month = memo(function Month({
  year,
  name,
  monthIndex,
  startWeekday,
  dayCount,
  todayIso,
  noteCounts,
  selectedDate,
  onOpenDay,
  onAddNote,
}) {
  const cells = useMemo(() => {
    const cellCount = Math.ceil((startWeekday + dayCount) / 7) * 7
    const month = String(monthIndex + 1).padStart(2, '0')

    return Array.from({ length: cellCount }, (_, i) => {
      const day = i - startWeekday + 1
      if (day < 1 || day > dayCount) return null

      const dayOfMonth = String(day).padStart(2, '0')
      return {
        day,
        date: `${year}-${month}-${dayOfMonth}`,
      }
    })
  }, [year, monthIndex, startWeekday, dayCount])

  return (
    <section className="glass-surface calendar-month w-full rounded-[2rem] p-4 sm:p-6">
      <div className="mb-4 flex items-center justify-between px-1">
        <h2 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
          {name}
        </h2>
      </div>

      <div className="grid grid-flow-row grid-cols-7 gap-2">
        {WEEKDAYS.map((weekday) => (
          <div
            key={weekday}
            className="pb-1 text-center text-xs font-semibold uppercase tracking-wider text-slate-500"
          >
            {weekday}
          </div>
        ))}

        {cells.map((cell, i) =>
          cell ? (
            <DayPreview
              key={cell.date}
              day={cell.day}
              date={cell.date}
              count={noteCounts[cell.date] ?? 0}
              isToday={cell.date === todayIso}
              isSelected={selectedDate === cell.date}
              onOpenDay={onOpenDay}
              onAddNote={onAddNote}
            />
          ) : (
            <div key={`empty-${i}`} aria-hidden="true" className="min-h-[4.75rem]" />
          )
        )}
      </div>
    </section>
  )
})

export default Month
