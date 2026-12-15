import useUserData from '../../context/useUserData'
import useAccount from '../../context/useAccount'

const TYPE_STYLES = {
  NUTRITION: 'glass-tag-nutrition',
  FITNESS: 'glass-tag-fitness',
  HYDRATION: 'glass-tag-hydration',
}

const PREVIEW_FIELDS_BY_TYPE = {
  NUTRITION: ['Actual meal time'],
  HYDRATION: ['Fluid type', 'Volume'],
  FITNESS: ['Activity', 'Duration'],
}

/**
 * Formats a 24-hour `HH:MM` (or `HH:MM:SS`) time string into 12-hour `h:MM AM/PM` display format.
 * Non-matching strings are returned trimmed as-is.
 *
 * @param {unknown} value - Raw time field value.
 * @returns {string} Formatted 12-hour time string, or empty string for non-string input.
 */
function formatTimeDisplay(value) {
  if (typeof value !== 'string') return ''
  const trimmed = value.trim()
  const match = trimmed.match(/^(\d{2}):(\d{2})(?::\d{2})?$/)
  if (!match) return trimmed

  const hours24 = Number(match[1])
  const minutes = match[2]
  const period = hours24 >= 12 ? 'PM' : 'AM'
  const hours12 = hours24 % 12 || 12
  return `${hours12}:${minutes} ${period}`
}

/**
 * Compact selectable note card displaying title, uppercase category badge, description,
 * and category-specific summary chips.
 *
 * @param {object} props - Component props.
 * @param {number} props.id - Note ID.
 * @param {string} [props.title] - Note title.
 * @param {string} props.type - Note category (`NUTRITION`, `FITNESS`, or `HYDRATION`).
 * @param {string} [props.date] - Optional ISO date (`YYYY-MM-DD`) displayed when shown outside a single-date sidebar.
 * @param {string} [props.description] - Optional note description.
 * @param {Array<{ title: string, value: string }>} [props.fields] - Structured category fields.
 * @param {boolean} [props.isTopResult=false] - Highlights the card with a golden halo as the top search match.
 * @param {() => void} [props.onSelect] - Optional callback invoked before loading the full note.
 * @returns {import('react').JSX.Element} Clickable note preview button.
 */
export default function NotePreview({
  id,
  title,
  type,
  date,
  description,
  fields,
  isTopResult = false,
  onSelect,
}) {
  const { fetchNote, selectedNote } = useUserData()
  const { token } = useAccount()

  const normalizedType = (type ?? '').toUpperCase()
  const isSelected = selectedNote?.id === id
  const tagClass =
    TYPE_STYLES[normalizedType] ?? 'bg-white/50 border border-white/60 text-slate-700'

  const previewDetails = (PREVIEW_FIELDS_BY_TYPE[normalizedType] ?? [])
    .map((fieldTitle) => {
      const match = fields?.find((field) => field?.title === fieldTitle)
      const rawValue = typeof match?.value === 'string' ? match.value.trim() : ''
      if (!rawValue) return null

      return {
        title: fieldTitle,
        value: fieldTitle === 'Actual meal time' ? formatTimeDisplay(rawValue) : rawValue,
      }
    })
    .filter(Boolean)

  return (
    <button
      type="button"
      onClick={() => {
        onSelect?.()
        fetchNote(token, id)
      }}
      className={`glass-subtle w-full rounded-2xl p-3.5 text-left transition-all duration-150 cursor-pointer ${
        isTopResult ? 'glass-top-result ' : ''
      }${
        isSelected
          ? isTopResult
            ? 'ring-2 ring-inset ring-amber-500/80'
            : 'ring-2 ring-inset ring-indigo-500/75 border-indigo-400/70 bg-white/80 shadow-sm'
          : isTopResult
            ? 'hover:-translate-y-0.5'
            : 'hover:-translate-y-0.5 hover:bg-white/65'
      }`}
    >
      {date && (
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-indigo-700/90">
          {date}
        </p>
      )}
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
      {(description || previewDetails.length > 0) && (
        <div className="mt-1.5 flex items-start justify-between gap-2.5">
          {description && (
            <p className="min-w-0 flex-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
              {description}
            </p>
          )}
          {previewDetails.length > 0 && (
            <div
              className={`flex shrink-0 flex-col gap-1 ${
                description ? 'max-w-[48%] items-end text-right' : 'max-w-full items-start text-left'
              }`}
            >
              {previewDetails.map((detail) => (
                <span
                  key={detail.title}
                  title={detail.title}
                  className="max-w-full truncate rounded-lg border border-white/70 bg-white/55 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                >
                  {detail.value}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </button>
  )
}
