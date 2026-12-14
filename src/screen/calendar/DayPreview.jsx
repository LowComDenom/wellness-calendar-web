import { memo } from 'react'

/**
 * Memoized calendar day tile showing the day number, note count badge, and quick-add button.
 *
 * @param {object} props - Component props.
 * @param {number} props.day - Day of the month (`1`–`31`).
 * @param {string} props.date - ISO date string (`YYYY-MM-DD`).
 * @param {number} props.count - Number of notes recorded on this date.
 * @param {boolean} props.isToday - Whether this tile represents today's date.
 * @param {boolean} props.isSelected - Whether this date is currently open in the sidebar.
 * @param {(date: string) => void} props.onOpenDay - Opens the sidebar to view notes for `date`.
 * @param {(date: string, hasNotes: boolean) => void} props.onAddNote - Opens the sidebar in new-note mode for `date`.
 * @returns {import('react').JSX.Element} Day cell element.
 */
const DayPreview = memo(function DayPreview({
  day,
  date,
  count,
  isToday,
  isSelected,
  onOpenDay,
  onAddNote,
}) {
  const hasNotes = count > 0

  return (
    <div
      className={`glass-subtle group relative flex min-h-[4.75rem] flex-col justify-between rounded-2xl p-2 transition-colors duration-150 ${
        isSelected
          ? 'ring-2 ring-indigo-500/75 bg-white/75'
          : hasNotes
            ? 'hover:bg-white/70'
            : 'opacity-85 hover:opacity-100 hover:bg-white/60'
      }`}
    >
      <div className="flex items-start justify-between gap-1">
        <button
          type="button"
          disabled={!hasNotes}
          onClick={() => onOpenDay(date)}
          aria-label={`${date}, ${count} notes`}
          className="flex flex-1 flex-col items-start text-left disabled:cursor-default"
        >
          <span
            className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold ${
              isToday
                ? 'bg-indigo-600/85 text-white shadow-sm'
                : hasNotes
                  ? 'text-slate-900'
                  : 'text-slate-500'
            }`}
          >
            {day}
          </span>
        </button>

        <button
          type="button"
          aria-label={`Add note for ${date}`}
          onClick={() => onAddNote(date, hasNotes)}
          className="glass-btn h-6 w-6 rounded-full text-xs font-bold text-slate-600 opacity-75 transition-opacity hover:text-indigo-700 group-hover:opacity-100"
        >
          +
        </button>
      </div>

      {hasNotes && (
        <button
          type="button"
          onClick={() => onOpenDay(date)}
          className="mt-1 inline-flex w-fit items-center rounded-full border border-emerald-400/45 bg-emerald-400/25 px-2 py-0.5 text-[11px] font-semibold text-emerald-900 transition-colors hover:bg-emerald-400/35 cursor-pointer"
        >
          {count} {count === 1 ? 'note' : 'notes'}
        </button>
      )}
    </div>
  )
})

export default DayPreview
