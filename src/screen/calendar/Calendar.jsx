import { useMemo, useEffect, useState } from 'react'

import useAccount from '../../context/useAccount'
import useUserData from '../../context/useUserData'

import Month from './Month'
import SideBar from '../side-bar/SideBar'

/**
 * @returns The entire calendar view
 */
export default function Calendar() {
  const { token } = useAccount()
  const { notes, fetchAllNotes } = useUserData()

  // controls the selected year
  const [year, setYear] = useState(() => new Date().getFullYear())
  // controls note creation
  const [noteStatus, setNoteStatus] = useState(false)
  // controls visibility of SideBar
  const [selectedDate, selectDate] = useState(null)

  useEffect(() => {
    if (token) fetchAllNotes(token)
  }, [token, fetchAllNotes])

  // gets the amount of notes on each date
  const noteCounts = useMemo(() => notes.reduce((counts, note) => {
      counts[note.date] = (counts[note.date] ?? 0) + 1
      return counts
    }, {}), [notes]
  )

  // Generated date information that allows components to fill out 24 calendar months.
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

  if (!token) return null

  return (
    <div className='flex flex-row self-center justify-center'>
      <div className='flex flex-col items-center min-h-0 gap-4'>
        <div className='flex items-center gap-4 mt-2'>
          <button type="button" onClick={() => setYear((y) => y - 1)} className='bg-white border-2 rounded-md px-2 py-1'>
            Prev Year
          </button>
          <span className='text-2xl font-semibold'>{year}</span>
          <button type="button" onClick={() => setYear((y) => y + 1)} className='bg-white border-2 rounded-md px-2 py-1'>
            Next Year
          </button>
        </div>
        {months.map(month => (
          <Month
            key={`${month.year}-${month.monthIndex}`} {...month}
            noteCounts={noteCounts}
            onSelect={selectDate}
            setNoteStatus={setNoteStatus}
          />
        ))}
      </div>
      {selectedDate &&
        <SideBar
          onSelect={selectDate}
          date={selectedDate}
          setNoteStatus={setNoteStatus}
          noteStatus={noteStatus}
        />
      }
    </div>
  )
}
