import { visibleCaseStudies } from '~/data/case-studies'
import { exeglyph } from '~/data/lab'
import { navSections } from '~/data/navigation'
import { visibleNotes } from '~/data/notes'
import { projects } from '~/data/projects'
import { site, profile } from '~/data/site'

export type PaletteGroup = 'Go to' | 'Work' | 'Lab' | 'Notes' | 'Actions'

export interface PaletteItem {
  id: string
  group: PaletteGroup
  label: string
  hint?: string
  keywords?: readonly string[]
  run: () => void | Promise<void>
}

export const paletteGroupOrder: readonly PaletteGroup[] = ['Go to', 'Work', 'Lab', 'Notes', 'Actions']

/**
 * Everything the palette can do. Each item maps to a real destination or action; nothing
 * is a placeholder. Built during setup because it reads runtime config (base URL).
 */
export function usePaletteItems(): PaletteItem[] {
  const { toggle: toggleTheme } = useTheme()
  const { polite: announce } = useAnnouncer()
  const resumeHref = publicPath(site.resume.path)
  const github = profile('github')
  const linkedin = profile('linkedin')

  const go = (to: string) => async () => {
    await navigateTo(to)
  }
  const openExternal = (href: string) => () => {
    window.open(href, '_blank', 'noopener,noreferrer')
  }

  const studies = new Set(visibleCaseStudies.map((c) => c.projectSlug))

  return [
    { id: 'home', group: 'Go to', label: 'Home', hint: 'Top of the page', run: go('/') },
    ...navSections.map((section) => ({
      id: `section-${section.id}`,
      group: 'Go to' as const,
      label: section.label,
      hint: `Section ${section.number}`,
      run: go(`/#${section.id}`),
    })),

    ...projects.map((project) => ({
      id: `project-${project.slug}`,
      group: 'Work' as const,
      label: project.title,
      hint: studies.has(project.slug) ? 'Case study' : project.category,
      keywords: [...project.stack, project.context, project.kind],
      run: go(studies.has(project.slug) ? `/work/${project.slug}` : '/#work'),
    })),

    {
      id: 'lab-exeglyph',
      group: 'Lab',
      label: exeglyph.title,
      hint: exeglyph.tagline,
      keywords: ['codebase', 'visualizer', 'graph', 'trace', 'typescript'],
      run: go('/lab/exeglyph'),
    },

    ...visibleNotes.map((note) => ({
      id: `note-${note.slug}`,
      group: 'Notes' as const,
      label: note.title,
      hint: note.draft ? 'Draft' : formatDay(note.published),
      keywords: note.tags,
      run: go(`/notes/${note.slug}`),
    })),

    {
      id: 'resume',
      group: 'Actions',
      label: `Download ${site.resume.label.toLowerCase()}`,
      hint: site.resume.detail,
      keywords: ['cv', 'resume', 'pdf'],
      run: () => {
        const link = document.createElement('a')
        link.href = resumeHref
        link.download = ''
        link.click()
      },
    },
    {
      id: 'copy-email',
      group: 'Actions',
      label: 'Copy email address',
      hint: site.email,
      keywords: ['contact', 'mail'],
      run: async () => {
        try {
          await navigator.clipboard.writeText(site.email)
          announce('Email address copied.')
        } catch {
          announce('Couldn’t copy. The address is in the Contact section.')
        }
      },
    },
    {
      id: 'write-email',
      group: 'Actions',
      label: 'Write an email',
      hint: site.email,
      keywords: ['contact', 'mail'],
      run: () => {
        window.location.href = `mailto:${site.email}`
      },
    },
    { id: 'github', group: 'Actions', label: 'Open GitHub', hint: github.handle, keywords: ['code', 'source'], run: openExternal(github.href) },
    { id: 'linkedin', group: 'Actions', label: 'Open LinkedIn', hint: linkedin.handle, keywords: ['profile'], run: openExternal(linkedin.href) },
    { id: 'theme', group: 'Actions', label: 'Switch theme', hint: 'Light or dark', keywords: ['dark', 'light', 'appearance'], run: toggleTheme },
  ]
}
