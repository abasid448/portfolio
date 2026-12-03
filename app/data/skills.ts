import type { SkillGroup } from '~/types/content'

/**
 * Grouped by how each set of tools is actually used, not by self-rated proficiency.
 * Every item comes from the previous skills list; nothing was added.
 */
export const skillGroups: readonly SkillGroup[] = [
  {
    id: 'android',
    label: 'Android',
    qualifier: 'What I work in every day',
    items: [
      'Kotlin',
      'Jetpack Compose',
      'Material 3',
      'Hilt',
      'Coroutines & Flow',
      'Room',
      'DataStore',
      'Navigation Compose',
      'Coil',
      'Maps Compose',
      'MVVM',
      'Clean Architecture',
    ],
  },
  {
    id: 'web',
    label: 'Web',
    qualifier: 'Shipped to production',
    items: [
      'React',
      'Next.js (App Router)',
      'TypeScript',
      'Tailwind CSS',
      'shadcn/ui',
      'Radix UI',
      'Framer Motion',
      'GSAP',
      'Apollo Client',
    ],
  },
  {
    id: 'cross-platform',
    label: 'Cross-platform',
    qualifier: 'Contributed to',
    items: ['React Native', 'Expo', 'Reanimated'],
  },
  {
    id: 'backend',
    label: 'Backend & data',
    qualifier: 'Contributing, and still learning',
    items: [
      'Node.js',
      'Express',
      'Apollo GraphQL',
      'graphql-ws',
      'REST',
      'Ktor',
      'JWT',
      'RBAC',
      'MongoDB',
      'Mongoose',
      'Redis',
      'AWS (S3, DynamoDB)',
    ],
  },
  {
    id: 'integrations',
    label: 'Integrations & tooling',
    qualifier: 'Services I have integrated',
    items: ['Firebase', 'FCM push', 'Razorpay', 'Cashfree', 'Twilio', 'Sentry'],
  },
  {
    id: 'foundations',
    label: 'Fundamentals',
    qualifier: 'What the rest stands on',
    items: ['Data structures & algorithms', 'SOLID'],
  },
]

export const interests: readonly string[] = [
  'Android architecture and modularisation',
  'Real-time GraphQL',
  'Developer tooling',
  'Backend engineering',
]
