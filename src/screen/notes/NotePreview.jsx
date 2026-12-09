import useUserData from "../../context/useUserData"
import useAccount from "../../context/useAccount"

/**
 *
 * @returns Reduced detail note component for use in list-like components
 */
export default function NotePreview({ id, title, type, description }) {
  const { fetchNote } = useUserData()
  const { token } = useAccount()
  
  return (
    <div
      onClick={() => fetchNote(token, id)}
      className="bg-gray-100-400 border-2 border-gray-300 rounded-md p-1"
    >
      <h4>{title} - {type}</h4>
      <p>{description}</p>
    </div>
  )
}