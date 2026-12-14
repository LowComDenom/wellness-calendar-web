import useUserData from '../../context/useUserData'
import useAccount from '../../context/useAccount'

const TYPE_STYLES = {
  NUTRITION: 'glass-tag-nutrition',
  FITNESS: 'glass-tag-fitness',
  HYDRATION: 'glass-tag-hydration',
}

/**
 * @returns Reduced detail note component for use in list-like components
 */
export default function NotePreview({ id, title, type, description, onSelect }) {
  const { fetchNote, selectedNote } = useUserData()
  const { token } = useAccount()

  const normalizedType = (type ?? '').toUpperCase()
  const isSelected = selectedNote?.id === id
  const tagClass =
    TYPE_STYLES[normalizedType] ?? 'bg-white/50 border border-white/60 text-slate-700'

  return (
    <button
      type="button"
      onClick={() => {
        onSelect?.()
        fetchNote(token, id)
      }}
      className={`glass-subtle w-full rounded-2xl p-3.5 text-left transition-all duration-150 cursor-pointer ${
        isSelected
          ? 'ring-2 ring-inset ring-indigo-500/75 border-indigo-400/70 bg-white/80 shadow-sm'
          : 'hover:-translate-y-0.5 hover:bg-white/65'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <h4 className="truncate text-sm font-semibold text-slate-900">
          {title || 'Untitled note'}
        </h4>
        <span
          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${tagClass}`}
        >
          {normalizedType}
        </span>
      </div>
      {description && (
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
          {description}
        </p>
      )}
    </button>
  )
}
