import useUserData from '../../context/useUserData'

import NoteForm from '../notes/NoteForm'
import NoteList from '../notes/NoteList'

/**
 * Animated sidebar panel displaying optional date notes, a new-note trigger, and the note editor form.
 *
 * @param {object} props - Component props.
 * @param {string} props.date - Selected date in `YYYY-MM-DD` format.
 * @param {string} [props.headingLabel='Selected Date'] - Eyebrow label shown above the date heading.
 * @param {boolean} [props.showDateNotes=true] - Whether to render the `NoteList` for `dateNotes`.
 * @param {boolean} [props.showNewNoteButton=true] - Whether to render the `+ New Note` button.
 * @param {boolean} props.isClosing - Whether the exit animation is currently playing.
 * @param {() => void} props.onClose - Starts closing the sidebar.
 * @param {() => void} props.onCloseComplete - Finalizes unmounting after the exit animation finishes.
 * @param {boolean} [props.isCreating=false] - Whether the sidebar is in new-note creation mode.
 * @param {(creating: boolean) => void} [props.setCreating] - Optional setter for creation mode.
 * @param {(selectingType: boolean) => void} [props.setNoteStatus] - Optional setter for the new-note type selector step.
 * @param {boolean} [props.noteStatus=false] - Whether the new-note type selector should be shown.
 * @returns {import('react').JSX.Element} Sidebar panel element.
 */
export default function SideBar({
  date,
  headingLabel = 'Selected Date',
  showDateNotes = true,
  showNewNoteButton = true,
  isClosing,
  onClose,
  onCloseComplete,
  isCreating = false,
  setCreating,
  setNoteStatus,
  noteStatus = false,
}) {
  const { setNote, selectedNote, dateNotes } = useUserData()

  const handleSelectNote = () => {
    setCreating?.(false)
    setNoteStatus?.(false)
  }

  return (
    <aside
      onAnimationEnd={(event) => {
        if (isClosing && event.target === event.currentTarget) {
          onCloseComplete()
        }
      }}
      className={`glass-elevated ${
        isClosing ? 'sidebar-exit' : 'sidebar-enter'
      } absolute inset-x-0 bottom-0 z-30 flex max-h-[80%] flex-col overflow-hidden rounded-[2rem] p-5 lg:relative lg:inset-x-auto lg:bottom-auto lg:z-20 lg:max-h-full lg:w-96 lg:shrink-0 lg:self-start`}
    >
      <div className="mb-4 flex shrink-0 items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-indigo-700">
            {headingLabel}
          </p>
          <h3 className="text-xl font-semibold tracking-tight text-slate-900">{date}</h3>
        </div>

        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="glass-btn h-8 w-8 rounded-full text-sm font-semibold text-slate-600"
        >
          ✕
        </button>
      </div>

      <div className="glass-scroll -mx-1.5 min-h-0 flex-1 overflow-y-auto px-1.5 py-1">
        {showDateNotes && dateNotes && dateNotes.length > 0 && (
          <div className="mb-4">
            <NoteList notes={dateNotes} onSelectNote={handleSelectNote} />
          </div>
        )}

        {showNewNoteButton && (
          <button
            type="button"
            onClick={() => {
              setNote(null)
              setNoteStatus?.(true)
              setCreating?.(true)
            }}
            className="glass-btn mb-4 w-full rounded-full py-2 text-sm font-semibold text-indigo-800"
          >
            + New Note
          </button>
        )}

        {(selectedNote || isCreating) && (
          <NoteForm
            key={selectedNote ? `note-${selectedNote.id}` : `new-${date}`}
            note={selectedNote}
            currentDate={date}
            noteStatus={noteStatus}
            setNoteStatus={setNoteStatus}
            setCreating={setCreating}
          />
        )}
      </div>
    </aside>
  )
}
