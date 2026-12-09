import { useState } from 'react'
import useUserData from '../../context/useUserData'

import NoteForm from '../notes/NoteForm'
import NoteList from './NoteList'

/**
 * @returns Side bar component that allows creating, editing, and deleting notes
 */
export default function SideBar({ onSelect, date, setNoteStatus, noteStatus }) {
  const { setNote, selectedNote, dateNotes, setDateNotes } = useUserData()

  const [isCreating, setCreating] = useState(false)

  return (
    <div className="bg-white border-3 rounded-md min-h-0 sticky top-0 self-start shrink-0 p-1">
      <h3 className='flex gap-1 justify-between'>
        <span className='text-2xl'>{date}</span>
        <button
          onClick={() => {
            onSelect(null);
            setNote(null);
            setDateNotes(null);
            setNoteStatus(false);
            setCreating(false);
          }}
          className="p-1">
          ❌ </button>
      </h3>
      {dateNotes && <NoteList notes={dateNotes} />}
      <button
        onClick={() => {
          setNote(null);
          setNoteStatus(true);
          setCreating(true);
        }}
      >➕</button>
      {(!dateNotes || selectedNote || isCreating) &&
        <NoteForm
          key={
            selectedNote
              ? `note-${selectedNote.id}`
              : `new-${date}`
          }
          note={selectedNote}
          currentDate={date}
          noteStatus={noteStatus}
        setNoteStatus={setNoteStatus}
        setCreating={setCreating}
        />}
    </div>
  )
}
