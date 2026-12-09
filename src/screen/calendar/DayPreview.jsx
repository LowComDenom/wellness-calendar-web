import useUserData from "../../context/useUserData"
import useAccount from "../../context/useAccount"

/**
 *
 * @returns Component to fill in the non-empty cells on each month
 */
export default function DayPreview({ day, date, count, onSelect, setNoteStatus }) {
  const { fetchDateNotes, setDateNotes, setNote } = useUserData()
  const { token } = useAccount()

  // cells are grayed out if no note is present for that date
  const hasNotes = count > 0

  return (
    <div className="border-2 rounded-md p-1">
      <button
        type="button"
        disabled={!hasNotes}
        onClick={() => {
          onSelect(date);
          fetchDateNotes(token, date);
          setNoteStatus(false);
          setNote(null);
        }}
        aria-label={`${date}, ${count} notes`}
        className="disabled:cursor-default disabled:opacity-50"
      >
        <span className="text-xl text-center">{day}</span>
        {hasNotes && <span className="bg-green-400 border-none rounded-xl text-center text-sm block">{count}</span>}
      </button>
      <button
        type='button'
        onClick={() => {
          onSelect(date);
          setNote(null);
          setNoteStatus(true);
          if (!hasNotes) setDateNotes(null);
          if (hasNotes) fetchDateNotes(token, date)
        }}
      >➕</button>
    </div>
  )
}
