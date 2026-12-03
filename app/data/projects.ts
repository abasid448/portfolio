import type { Project } from '~/types/content'

/**
 * Selected work, in display order: Android first, then web, cross-platform and backend.
 *
 * `status` is set only where existing, published copy states it: "In active development"
 * for the Android app, and the production web consoles named in the Deelo experience entry.
 * Everything else stays unlabelled until confirmed.
 */
export const projects: readonly Project[] = [
  {
    slug: 'deelo-android',
    title: 'Deelo — Android',
    kind: 'android',
    category: 'Android · Native',
    context: 'Deelo',
    status: 'ongoing',
    involvement: 'Sole developer',
    summary: 'Multi-role Android app for customers, agents, freelancers and shops.',
    description:
      'Multi-role Android app (customer, agent, freelancer and shop) with real-time orders, maps and payments, built end to end on a multi-module Clean Architecture codebase.',
    stack: ['Kotlin', 'Jetpack Compose', 'Material 3', 'Hilt', 'Apollo GraphQL', 'Coroutines', 'Room', 'Maps Compose', 'Firebase'],
    featured: true,
  },
  {
    slug: 'connect',
    title: 'Connect — Social app',
    kind: 'android',
    category: 'Android · Personal',
    context: 'Personal',
    involvement: 'Personal project',
    summary: 'Social app with posts and direct messaging.',
    description:
      'Social networking app that lets users connect through posts and direct messaging, with real-time interaction.',
    stack: ['Kotlin', 'Jetpack Compose', 'Ktor', 'MongoDB'],
    links: [
      { label: 'App source', href: 'https://github.com/abasid448/connect-Social-network' },
      { label: 'Server source', href: 'https://github.com/abasid448/connect-Social-networkServer' },
    ],
  },
  {
    slug: 'deelo-agent-dashboard',
    title: 'Agent Admin Dashboard',
    kind: 'web',
    category: 'Web · Console',
    context: 'Deelo',
    status: 'production',
    involvement: 'Frontend developer',
    summary: 'Real-time operations dashboard for agent management.',
    description:
      'Real-time operations dashboard with data tables, analytics charts and interactive maps for agent management.',
    stack: ['Next.js', 'TypeScript', 'Tailwind', 'Apollo Client', 'graphql-ws', 'shadcn/ui', 'TanStack Table', 'Recharts', 'Leaflet'],
  },
  {
    slug: 'deelo-onboarding-web',
    title: 'Onboarding portal & landing',
    kind: 'web',
    category: 'Web · Marketing',
    context: 'Deelo',
    status: 'production',
    involvement: 'Frontend developer',
    summary: 'Merchant onboarding flow and an SEO-focused marketing site.',
    description:
      'Merchant onboarding flow, plus an SEO-optimised marketing site with animation and motion design.',
    stack: ['Next.js', 'TypeScript', 'Tailwind', 'Framer Motion', 'GSAP', 'Lottie'],
  },
  {
    slug: 'deelo-react-native',
    title: 'Deelo — React Native',
    kind: 'cross-platform',
    category: 'Mobile · React Native',
    context: 'Deelo',
    involvement: 'Contributor',
    summary: 'The React Native and Expo build of the Deelo app.',
    description:
      'The React Native and Expo build of the Deelo Android app, with in-app payments, live location and push notifications.',
    stack: ['React Native', 'Expo', 'Apollo Client', 'GraphQL', 'Reanimated', 'Razorpay', 'Cashfree'],
  },
  {
    slug: 'deelo-backend',
    title: 'Deelo backend API',
    alias: 'mumu-apis',
    kind: 'backend',
    category: 'Backend · GraphQL',
    context: 'Deelo',
    involvement: 'Contributor',
    summary: 'Modular GraphQL API behind the Deelo platform.',
    description:
      'Modular GraphQL API behind the Deelo platform: real-time subscriptions, auth, payments and notifications.',
    stack: ['Node.js', 'Express', 'Apollo Server', 'MongoDB', 'Mongoose', 'Redis', 'AWS S3', 'JWT · RBAC'],
  },
]

export const featuredProject = projects.find((p) => p.featured)

export const indexedProjects = projects.filter((p) => !p.featured)

export function projectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug)
}
