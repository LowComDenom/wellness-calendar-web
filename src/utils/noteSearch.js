/**
 * Builds a multiset map of character bigrams for fuzzy Dice similarity scoring.
 *
 * @param {string} text - Normalized lowercase string.
 * @returns {Map<string, number>} Map of 2-character slices to occurrence counts.
 */
function buildBigrams(text) {
  const bigrams = new Map()
  for (let i = 0; i < text.length - 1; i++) {
    const pair = text.slice(i, i + 2)
    bigrams.set(pair, (bigrams.get(pair) ?? 0) + 1)
  }
  return bigrams
}

/**
 * Computes the Sørensen–Dice bigram similarity between two lowercase strings (`0` to `1`).
 *
 * @param {string} a - First normalized string.
 * @param {string} b - Second normalized string.
 * @returns {number} Similarity score between `0` and `1`.
 */
function diceSimilarity(a, b) {
  if (!a || !b) return 0
  if (a === b) return 1
  if (a.length < 2 || b.length < 2) {
    return b.includes(a) || a.includes(b) ? 0.5 : 0
  }

  const bigramsA = buildBigrams(a)
  const bigramsB = buildBigrams(b)
  let overlap = 0

  for (const [pair, countA] of bigramsA.entries()) {
    const countB = bigramsB.get(pair)
    if (countB) overlap += Math.min(countA, countB)
  }

  return (2 * overlap) / (a.length - 1 + (b.length - 1))
}

/**
 * Scores how closely a single query token matches a normalized text field (`0` to `1`).
 *
 * @param {string} token - Normalized query token.
 * @param {string} text - Normalized target field string.
 * @param {string[]} words - Pre-split alphanumeric words from `text`.
 * @returns {number} Similarity score between `0` and `1`.
 */
function scoreTokenAgainstText(token, text, words) {
  if (!token || !text) return 0
  if (text === token) return 1
  if (text.startsWith(token)) return 0.9

  let bestWordScore = 0
  for (const word of words) {
    if (word === token) return 0.95
    if (word.startsWith(token)) {
      bestWordScore = Math.max(bestWordScore, 0.85)
    } else if (word.includes(token)) {
      bestWordScore = Math.max(bestWordScore, 0.72)
    } else {
      bestWordScore = Math.max(bestWordScore, diceSimilarity(token, word) * 0.65)
    }
  }

  if (text.includes(token)) {
    return Math.max(bestWordScore, 0.7)
  }

  return Math.max(bestWordScore, diceSimilarity(token, text) * 0.5)
}

/**
 * Scores a single note field against the full normalized query and its tokens.
 *
 * @param {string} rawText - Raw field text from a note.
 * @param {string} normalizedQuery - Lowercased, trimmed search query.
 * @param {string[]} queryTokens - Non-empty whitespace-delimited query tokens.
 * @returns {number} Field similarity score between `0` and `1`.
 */
function scoreField(rawText, normalizedQuery, queryTokens) {
  if (typeof rawText !== 'string') return 0
  const text = rawText.trim().toLowerCase()
  if (!text) return 0

  if (text === normalizedQuery) return 1
  if (text.startsWith(normalizedQuery)) return 0.92
  if (text.includes(normalizedQuery)) return 0.8

  const words = text.split(/[^a-z0-9]+/).filter(Boolean)
  let tokenScoreSum = 0
  for (const token of queryTokens) {
    tokenScoreSum += scoreTokenAgainstText(token, text, words)
  }

  const avgTokenScore = queryTokens.length > 0 ? tokenScoreSum / queryTokens.length : 0
  const wholeDice = diceSimilarity(normalizedQuery, text) * 0.6
  return Math.max(avgTokenScore, wholeDice)
}

/**
 * Computes an overall weighted similarity score for a note against a search query.
 *
 * @param {object} note - Note object (`title`, `type`, `date`, `description`, `fields`).
 * @param {string} query - Raw search query string.
 * @returns {number} Composite similarity score (`>= 0`).
 */
export function scoreNoteSimilarity(note, query) {
  const normalizedQuery = typeof query === 'string' ? query.trim().toLowerCase() : ''
  if (!normalizedQuery || !note) return 0

  const queryTokens = normalizedQuery.split(/\s+/).filter(Boolean)
  if (queryTokens.length === 0) return 0

  const titleScore = scoreField(note.title, normalizedQuery, queryTokens) * 3.0
  const typeScore = scoreField(note.type, normalizedQuery, queryTokens) * 2.5
  const dateScore = scoreField(note.date, normalizedQuery, queryTokens) * 2.2
  const descriptionScore = scoreField(note.description, normalizedQuery, queryTokens) * 1.8

  let bestFieldValueScore = 0
  let bestFieldTitleScore = 0
  let totalFieldValueScore = 0

  if (Array.isArray(note.fields)) {
    for (const field of note.fields) {
      const valueScore = scoreField(field?.value, normalizedQuery, queryTokens)
      const labelScore = scoreField(field?.title, normalizedQuery, queryTokens)
      bestFieldValueScore = Math.max(bestFieldValueScore, valueScore)
      bestFieldTitleScore = Math.max(bestFieldTitleScore, labelScore)
      totalFieldValueScore += valueScore
    }
  }

  const fieldScore =
    bestFieldValueScore * 2.4 +
    Math.min(1.5, totalFieldValueScore * 0.35) +
    bestFieldTitleScore * 0.6

  return titleScore + typeScore + dateScore + descriptionScore + fieldScore
}

/**
 * Orders an array of notes from highest similarity to lowest for a given search query,
 * breaking ties chronologically newest-to-oldest (then by newest ID).
 *
 * @param {Array<object>} notes - All user notes to rank.
 * @param {string} query - Search query string.
 * @returns {Array<object>} New array of notes ordered by descending similarity.
 */
export function rankNotesBySimilarity(notes, query) {
  const normalizedQuery = typeof query === 'string' ? query.trim() : ''

  return [...(notes ?? [])]
    .map((note) => ({
      note,
      score: normalizedQuery ? scoreNoteSimilarity(note, normalizedQuery) : 0,
    }))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score
      const dateDiff = (b.note.date ?? '').localeCompare(a.note.date ?? '')
      if (dateDiff !== 0) return dateDiff
      return (b.note.id ?? 0) - (a.note.id ?? 0)
    })
    .map(({ note }) => note)
}
