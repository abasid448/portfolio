import { visibleNotes } from './notes'

export type SectionId = 'index' | 'work' | 'lab' | 'notes' | 'about' | 'contact'

export interface HomeSection {
  id: SectionId
  /** Short name used in navigation and the index rail. */
  label: string
  /** Two-digit position on the home page, e.g. "02". */
  number: string
}

const sectionOrder: readonly { id: SectionId; label: string }[] = [
  { id: 'index', label: 'Index' },
  { id: 'work', label: 'Work' },
  { id: 'lab', label: 'Lab' },
  { id: 'notes', label: 'Notes' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
]

/**
 * The home page's sections, numbered in order. Notes is left out until a note is published,
 * so the navigation never points at an empty section.
 */
export const homeSections: readonly HomeSection[] = sectionOrder
  .filter((s) => s.id !== 'notes' || visibleNotes.length > 0)
  .map((s, i) => ({ ...s, number: String(i + 1).padStart(2, '0') }))

/** Sections that appear in the header navigation (everything but the hero). */
export const navSections: readonly HomeSection[] = homeSections.filter((s) => s.id !== 'index')

export function homeSection(id: SectionId): HomeSection {
  const section = homeSections.find((s) => s.id === id)
  if (!section) throw new Error(`Section "${id}" is not visible in this build`)
  return section
}

/** Which navigation entry a non-home route belongs to. */
export function sectionForPath(path: string): SectionId | undefined {
  if (path.startsWith('/work/')) return 'work'
  if (path.startsWith('/lab/')) return 'lab'
  if (path.startsWith('/notes/')) return 'notes'
  return undefined
}
