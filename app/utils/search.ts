export interface Searchable {
  label: string
  keywords?: readonly string[]
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Scores an item against a query. Every word in the query must match somewhere, or the
 * score is 0. A label starting with the word beats a word boundary, which beats a substring.
 * An empty query matches everything equally.
 */
export function scoreMatch(item: Searchable, query: string): number {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return 1

  const label = item.label.toLowerCase()
  const haystack = [label, ...(item.keywords ?? []).map((k) => k.toLowerCase())].join(' ')
  let score = 0

  for (const word of words) {
    if (label.startsWith(word)) score += 3
    else if (new RegExp(`\\b${escapeRegExp(word)}`).test(haystack)) score += 2
    else if (haystack.includes(word)) score += 1
    else return 0
  }
  return score
}
