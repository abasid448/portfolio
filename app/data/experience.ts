import type { TimelineEntry } from '~/types/content'

export const timeline: readonly TimelineEntry[] = [
  {
    start: '2024-03',
    title: 'Android Developer',
    org: 'Deelo · early-stage startup',
    kind: 'work',
    points: [
      "Sole developer and owner of Deelo's native Android app: a multi-module Clean Architecture codebase for customer, agent, freelancer and shop flows, in Kotlin, Compose, Hilt and Apollo GraphQL.",
      'Built and shipped the production web consoles, the Agent Admin Dashboard and the onboarding portal, in React and Next.js with Apollo Client and real-time graphql-ws subscriptions.',
      'Contributed to the Node.js GraphQL backend (Express, Apollo, MongoDB, Redis): JWT and RBAC auth, Razorpay and Cashfree payments, push notifications.',
      'Delivered the SEO-optimised marketing landing page and contributed to the cross-platform customer app.',
    ],
  },
  {
    start: '2022-09',
    end: '2023-12',
    title: 'Android Development Intern',
    org: 'Brototype · Kottayam',
    kind: 'work',
    points: [
      'Intensive hands-on training in Android development, Kotlin and software fundamentals.',
    ],
  },
  {
    start: '2019-07',
    end: '2022-07',
    title: 'B.Sc. Computer Science',
    org: 'College of Applied Sciences (IHRD), Puthuppally',
    kind: 'education',
    points: [
      'Computer science foundations: data structures and algorithms, object-oriented programming.',
    ],
  },
]
