import type { CaseStudy } from '~/types/content'

/**
 * Case studies. A study is generated only when `draft` is false, and a section renders only
 * when it has content. Nothing here may go beyond facts the site already states or that have
 * been confirmed for publication.
 *
 * Deelo Android is a draft built from existing copy alone. Problem, architecture detail,
 * challenges, trade-offs, outcomes and lessons need first-hand input before it can publish.
 */
export const caseStudies: readonly CaseStudy[] = [
  {
    projectSlug: 'deelo-android',
    draft: true,
    sections: {
      overview: [
        {
          type: 'p',
          text: 'Multi-role Android app (customer, agent, freelancer and shop) with real-time orders, maps and payments, built end to end on a multi-module Clean Architecture codebase.',
        },
      ],
      role: [
        {
          type: 'p',
          text: "Sole developer and owner of Deelo's native Android app: a multi-module Clean Architecture codebase for customer, agent, freelancer and shop flows, in Kotlin, Compose, Hilt and Apollo GraphQL.",
        },
      ],
      technology: [
        {
          type: 'list',
          items: [
            'Kotlin and Jetpack Compose with Material 3 for the UI',
            'Hilt for dependency injection',
            'Apollo GraphQL for the API',
            'Coroutines for asynchronous work',
            'Room for local persistence',
            'Maps Compose for maps',
            'Firebase',
          ],
        },
      ],
    },
  },
]

export const visibleCaseStudies: readonly CaseStudy[] = caseStudies.filter(
  (c) => import.meta.dev || !c.draft,
)

export function caseStudyFor(projectSlug: string): CaseStudy | undefined {
  return visibleCaseStudies.find((c) => c.projectSlug === projectSlug)
}
