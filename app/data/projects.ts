export interface Project {
  tag: string
  title: string
  note?: string
  role: string
  description: string
  stack: string[]
}

export const projects: Project[] = [
  {
    tag: 'Android · Native',
    title: 'Deelo Android App',
    role: 'Sole Developer · In active development',
    description:
      'Multi-role Android app (customer, agent, freelancer, shop) with real-time orders, maps and payments — architected end-to-end on a scalable multi-module Clean Architecture.',
    stack: ['Kotlin', 'Jetpack Compose', 'Material 3', 'Hilt', 'Apollo GraphQL', 'Coroutines', 'Room', 'Maps Compose', 'Firebase'],
  },
  {
    tag: 'Web · Console',
    title: 'Deelo Agent Admin Dashboard',
    role: 'Frontend Developer',
    description:
      'Real-time operations dashboard with data tables, analytics charts and interactive maps for agent management.',
    stack: ['Next.js', 'TypeScript', 'Tailwind', 'Apollo Client', 'graphql-ws', 'shadcn/ui', 'TanStack Table', 'Recharts', 'Leaflet'],
  },
  {
    tag: 'Mobile · React Native',
    title: 'Deelo Android — React Native',
    role: 'Contributor',
    description:
      'The React Native & Expo build of the Deelo Android app — with in-app payments, live location and push notifications.',
    stack: ['React Native', 'Expo', 'Apollo Client', 'GraphQL', 'Reanimated', 'Razorpay', 'Cashfree'],
  },
  {
    tag: 'Backend · GraphQL',
    title: 'Deelo Backend API',
    note: '(mumu-apis)',
    role: 'Contributor',
    description:
      'Modular GraphQL API powering the entire Deelo platform — real-time subscriptions, auth, payments and notifications.',
    stack: ['Node.js', 'Express', 'Apollo Server', 'MongoDB', 'Mongoose', 'Redis', 'AWS S3', 'JWT · RBAC'],
  },
  {
    tag: 'Web · Marketing',
    title: 'Onboarding Portal & Landing',
    role: 'Frontend Developer',
    description:
      'Merchant onboarding flow plus an SEO-optimized marketing site with rich animation and motion design.',
    stack: ['Next.js', 'TypeScript', 'Tailwind', 'Framer Motion', 'GSAP', 'Lottie'],
  },
  {
    tag: 'Personal',
    title: 'Connect — Social App',
    role: 'Personal Project',
    description:
      'Social networking app that lets users connect through posts and direct messaging, with real-time interaction.',
    stack: ['Kotlin', 'Jetpack Compose', 'Ktor', 'MongoDB'],
  },
]
