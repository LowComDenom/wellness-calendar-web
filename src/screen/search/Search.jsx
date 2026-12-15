import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'

import useAccount from '../../context/useAccount'
import useUserData from '../../context/useUserData'
import { rankNotesBySimilarity } from '../../utils/noteSearch'

import NoteList from '../notes/NoteList'
import SideBar from '../side-bar/SideBar'

/**
 * Authenticated client-side search results view.
 * Fetches all user notes, orders them by similarity to the submitted `q` query parameter,
 * displays them via `NoteList`, and opens the shared `SideBar` when a note is selected.
 *
 * @returns {import('react').JSX.Element | null} Search results view, or `null` when unauthenticated.
 */
export default function Search() {
  const { token } = useAccount()
  const { notes, selectedNote, setNote, fetchAllNotes } = useUserData()
  const [searchParams] = useSearchParams()

  const query = (searchParams.get('q') ?? '').trim()

  const [isClosingSidebar, setClosingSidebar] = useState(false)
  const closeSidebarTimerRef = useRef(null)

  useEffect(() => {
    if (!token) return
    fetchAllNotes(token)
  }, [token, fetchAllNotes])

  useEffect(() => {
    return () => {
      if (closeSidebarTimerRef.current !== null) {
        window.clearTimeout(closeSidebarTimerRef.current)
      }
      setNote(null)
    }
  }, [setNote])

  const orderedNotes = useMemo(
    () => rankNotesBySimilarity(notes, query),
    [notes, query]
  )

  const finishCloseSidebar = useCallback(() => {
    if (closeSidebarTimerRef.current !== null) {
      window.clearTimeout(closeSidebarTimerRef.current)
      closeSidebarTimerRef.current = null
    }
    setClosingSidebar(false)
    setNote(null)
  }, [setNote])

  const handleCloseSidebar = useCallback(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finishCloseSidebar()
      return
    }
    setClosingSidebar(true)
    if (closeSidebarTimerRef.current !== null) {
      window.clearTimeout(closeSidebarTimerRef.current)
    }
    closeSidebarTimerRef.current = window.setTimeout(finishCloseSidebar, 180)
  }, [finishCloseSidebar])

  const handleSelectNote = useCallback(() => {
    if (closeSidebarTimerRef.current !== null) {
      window.clearTimeout(closeSidebarTimerRef.current)
      closeSidebarTimerRef.current = null
    }
    setClosingSidebar(false)
  }, [])

  if (!token) return null

  const hasSelectedNote = Boolean(selectedNote?.id)

  return (
    <div className="relative mx-auto flex h-full w-full max-w-[74rem] items-start justify-center">
      <div className="glass-scroll flex h-full min-h-0 w-full max-w-3xl flex-1 flex-col gap-4 overflow-y-auto px-2 pb-6 pt-1">
        <div className="glass-elevated sticky top-0 z-20 flex shrink-0 items-center justify-center gap-2 self-center rounded-full px-4 py-2">
          <span className="text-xs font-semibold text-indigo-700 sm:text-sm">
            {query ? `Results for "${query}" · ` : ''}
            {orderedNotes.length} {orderedNotes.length === 1 ? 'note' : 'notes'}
          </span>
        </div>

        {orderedNotes.length > 0 ? (
          <div className="glass-surface rounded-[2rem] p-4 sm:p-6">
            <NoteList
              notes={orderedNotes}
              showDate
              highlightFirst={Boolean(query)}
              onSelectNote={handleSelectNote}
            />
          </div>
        ) : (
          <div className="glass-surface flex flex-col items-center justify-center gap-3 rounded-[2rem] p-10 text-center">
            <p className="text-base font-semibold text-slate-900">No notes yet</p>
            <p className="max-w-sm text-sm text-slate-600">
              Head to the calendar to log your first nutrition, fitness, or hydration entry.
            </p>
            <Link to="/calendar" className="glass-btn-primary mt-1 rounded-full px-5 py-2 text-sm">
              Open Calendar
            </Link>
          </div>
        )}
      </div>

      <div className={`sidebar-slot ${hasSelectedNote && !isClosingSidebar ? 'sidebar-slot-open' : ''}`}>
        {hasSelectedNote && (
          <SideBar
            date={selectedNote.date}
            headingLabel="Selected Note"
            showDateNotes={false}
            showNewNoteButton={false}
            isClosing={isClosingSidebar}
            onClose={handleCloseSidebar}
            onCloseComplete={finishCloseSidebar}
          />
        )}
      </div>
    </div>
  )
}
