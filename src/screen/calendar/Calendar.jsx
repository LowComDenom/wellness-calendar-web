import { useCallback, useEffect, useMemo, useState } from 'react'

import useAccount from '../../context/useAccount'
import useUserData from '../../context/useUserData'

import Month from './Month'
import SideBar from '../side-bar/SideBar'

const TODAY_ISO = (() => {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
})()

/**
 * @returns The entire calendar view
 */
export default function Calendar() {
  const { token } = useAccount()
  const { notes, fetchAllNotes, fetchDateNotes, setDateNotes, setNote } = useUserData()

  const currentYear = new Date().getFullYear()

  // controls the selected year
  const [year, setYear] = useState(currentYear)
  // controls note creation
  const [isCreating, setCreating] = useState(false)
  const [noteStatus, setNoteStatus] = useState(false)
  // controls visibility of SideBar
  const [selectedDate, selectDate] = useState(null)

  useEffect(() => {
    if (token) fetchAllNotes(token)
  }, [token, fetchAllNotes])

  // gets the amount of notes on each date
  const noteCounts = useMemo(
    () =>
      notes.reduce((counts, note) => {
        counts[note.date] = (counts[note.date] ?? 0) + 1
        return counts
      }, {}),
    [notes]
  )

  // Generated date information for each month in the selected year
  const months = useMemo(() => {
    return Array.from({ length: 12 }, (_, monthIndex) => {
      const firstDay = new Date(year, monthIndex, 1)

      return {
        year,
        monthIndex,
        name: new Intl.DateTimeFormat(undefined, {
          month: 'long',
          year: 'numeric',
        }).format(firstDay),
        dayCount: new Date(year, monthIndex + 1, 0).getDate(),
        startWeekday: firstDay.getDay(),
      }
    })
  }, [year])

  const handleOpenDay = useCallback(
    (date) => {
      selectDate(date)
      fetchDateNotes(token, date)
      setCreating(false)
      setNoteStatus(false)
      setNote(null)
    },
    [token, fetchDateNotes, setNote]
  )

  const handleAddNote = useCallback(
    (date, hasNotes) => {
      selectDate(date)
      setNote(null)
      setCreating(true)
      setNoteStatus(true)
      if (!hasNotes) setDateNotes([])
      if (hasNotes) fetchDateNotes(token, date)
    },
    [token, fetchDateNotes, setDateNotes, setNote]
  )

  if (!token) return null

  return (
    <div className="relative mx-auto flex h-full w-full max-w-6xl items-start justify-center gap-6">
      <div className="glass-scroll flex h-full min-h-0 w-full max-w-3xl flex-1 flex-col items-center gap-5 overflow-y-auto px-2 pb-4 pt-1">
        <div className="glass-elevated sticky top-0 z-20 flex shrink-0 items-center gap-3 rounded-full px-3 py-2">
          <button
            type="button"
            onClick={() => setYear((y) => y - 1)}
            className="glass-btn rounded-full px-4 py-1.5 text-sm font-medium"
          >
            ← Prev
          </button>

          <span className="min-w-[5rem] text-center text-xl font-semibold tracking-tight text-slate-900">
            {year}
          </span>

          <button
            type="button"
            onClick={() => setYear((y) => y + 1)}
            className="glass-btn rounded-full px-4 py-1.5 text-sm font-medium"
          >
            Next →
          </button>

          {year !== currentYear && (
            <button
              type="button"
              onClick={() => setYear(currentYear)}
              className="glass-btn rounded-full px-3 py-1.5 text-xs font-semibold text-indigo-700"
            >
              Today
            </button>
          )}
        </div>

        <div className="flex w-full flex-col gap-5">
          {months.map((month) => (
            <Month
              key={`${month.year}-${month.monthIndex}`}
              {...month}
              todayIso={TODAY_ISO}
              noteCounts={noteCounts}
              selectedDate={selectedDate}
              onOpenDay={handleOpenDay}
              onAddNote={handleAddNote}
            />
          ))}
        </div>
      </div>

      {selectedDate && (
        <SideBar
          onSelect={selectDate}
          date={selectedDate}
          isCreating={isCreating}
          setCreating={setCreating}
          setNoteStatus={setNoteStatus}
          noteStatus={noteStatus}
        />
      )}
    </div>
  )
}
