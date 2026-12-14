import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'

import useAccount from '../../context/useAccount'
import useUserData from '../../context/useUserData'

import NoteList from '../side-bar/NoteList'
import NoteForm from '../notes/NoteForm'

/**
 * Sorts notes chronologically from newest to oldest, breaking same-day ties by newest ID first.
 *
 * @param {Array<{ id?: number, date?: string }>} notes - Unsorted list of user notes.
 * @returns {Array<object>} New array sorted newest to oldest.
 */
function sortNotesNewestFirst(notes) {
  return [...notes].sort((a, b) => {
    const dateDiff = (b.date ?? '').localeCompare(a.date ?? '')
    if (dateDiff !== 0) return dateDiff
    return (b.id ?? 0) - (a.id ?? 0)
  })
}

/**
 * Authenticated chronological timeline view displaying all user notes newest to oldest
 * via `NoteList`, with a slide-in editor panel when a note is selected.
 *
 * @returns {import('react').JSX.Element | null} Timeline view, or `null` when unauthenticated.
 */
export default function Timeline() {
  const { token } = useAccount()
  const { notes, selectedNote, setNote, fetchAllNotes } = useUserData()

  const [isClosingPanel, setClosingPanel] = useState(false)
  const closePanelTimerRef = useRef(null)

  useEffect(() => {
    if (!token) return
    fetchAllNotes(token)
  }, [token, fetchAllNotes])

  useEffect(() => {
    return () => {
      if (closePanelTimerRef.current !== null) {
        window.clearTimeout(closePanelTimerRef.current)
      }
      setNote(null)
    }
  }, [setNote])

  const sortedNotes = useMemo(() => sortNotesNewestFirst(notes), [notes])

  const finishClosePanel = useCallback(() => {
    if (closePanelTimerRef.current !== null) {
      window.clearTimeout(closePanelTimerRef.current)
      closePanelTimerRef.current = null
    }
    setClosingPanel(false)
    setNote(null)
  }, [setNote])

  const handleClosePanel = useCallback(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finishClosePanel()
      return
    }
    setClosingPanel(true)
    if (closePanelTimerRef.current !== null) {
      window.clearTimeout(closePanelTimerRef.current)
    }
    closePanelTimerRef.current = window.setTimeout(finishClosePanel, 180)
  }, [finishClosePanel])

  const handleSelectNote = useCallback(() => {
    if (closePanelTimerRef.current !== null) {
      window.clearTimeout(closePanelTimerRef.current)
      closePanelTimerRef.current = null
    }
    setClosingPanel(false)
  }, [])

  if (!token) return null

  const hasSelectedNote = Boolean(selectedNote?.id)

  return (
    <div className="relative mx-auto flex h-full w-full max-w-[74rem] items-start justify-center">
      <div className="glass-scroll flex h-full min-h-0 w-full max-w-3xl flex-1 flex-col gap-4 overflow-y-auto px-2 pb-6 pt-1">
        <div className="glass-elevated sticky top-0 z-20 flex shrink-0 items-center justify-between gap-3 rounded-full px-5 py-2.5">
          <h1 className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
            Timeline
          </h1>
          <span className="glass-subtle rounded-full px-3 py-1 text-xs font-semibold text-indigo-700">
            {sortedNotes.length} {sortedNotes.length === 1 ? 'note' : 'notes'}
          </span>
        </div>

        {sortedNotes.length > 0 ? (
          <div className="glass-surface rounded-[2rem] p-4 sm:p-6">
            <NoteList notes={sortedNotes} showDate onSelectNote={handleSelectNote} />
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

      <div className={`sidebar-slot ${hasSelectedNote && !isClosingPanel ? 'sidebar-slot-open' : ''}`}>
        {hasSelectedNote && (
          <aside
            onAnimationEnd={(event) => {
              if (isClosingPanel && event.target === event.currentTarget) {
                finishClosePanel()
              }
            }}
            className={`glass-elevated ${
              isClosingPanel ? 'sidebar-exit' : 'sidebar-enter'
            } absolute inset-x-0 bottom-0 z-30 flex max-h-[80%] flex-col overflow-hidden rounded-[2rem] p-5 lg:relative lg:inset-x-auto lg:bottom-auto lg:z-20 lg:max-h-full lg:w-96 lg:shrink-0 lg:self-start`}
          >
            <div className="mb-4 flex shrink-0 items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-indigo-700">
                  Selected Note
                </p>
                <h2 className="text-xl font-semibold tracking-tight text-slate-900">
                  {selectedNote.date}
                </h2>
              </div>

              <button
                type="button"
                aria-label="Close note panel"
                onClick={handleClosePanel}
                className="glass-btn h-8 w-8 rounded-full text-sm font-semibold text-slate-600"
              >
                ✕
              </button>
            </div>

            <div className="glass-scroll -mx-1.5 min-h-0 flex-1 overflow-y-auto px-1.5 py-1">
              <NoteForm
                key={`note-${selectedNote.id}`}
                note={selectedNote}
                currentDate={selectedNote.date}
                noteStatus={false}
                setNoteStatus={() => {}}
              />
            </div>
          </aside>
        )}
      </div>
    </div>
  )
}
