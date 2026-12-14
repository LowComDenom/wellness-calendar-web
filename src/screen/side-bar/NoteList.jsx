import NotePreview from '../notes/NotePreview'

/**
 * @returns List out the notes for a given date
 */
export default function NoteList({ notes, onSelectNote }) {
  return (
    <div className="flex flex-col gap-2.5">
      {notes.map((note) => (
        <NotePreview
          key={note.id}
          title={note.title}
          type={note.type}
          description={note.description}
          fields={note.fields}
          id={note.id}
          onSelect={onSelectNote}
        />
      ))}
    </div>
  )
}
