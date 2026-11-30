export interface TimelineItem {
  when: string
  title: string
  org: string
  points: string[]
}

export interface TimelineColumn {
  icon: string
  heading: string
  items: TimelineItem[]
}

export const experienceColumns: TimelineColumn[] = [
  {
    icon: 'i-briefcase',
    heading: 'Experience',
    items: [
      {
        when: 'Mar 2024 — Present',
        title: 'Android Developer',
        org: 'Deelo · Early-Stage Startup',
        points: [
          "Sole developer and owner of Deelo's native Android app — architecting a multi-module, Clean Architecture codebase for customer, agent, freelancer and shop flows with Kotlin, Compose, Hilt and Apollo GraphQL.",
          'Built and shipped production React/Next.js web consoles — Agent Admin Dashboard and Onboarding portal — with Apollo Client and real-time graphql-ws subscriptions.',
          'Contributed to the Node.js GraphQL backend (Express + Apollo, MongoDB, Redis) with JWT + RBAC auth, Razorpay/Cashfree payments and push notifications.',
          'Delivered an SEO-optimized marketing landing page with rich motion design, plus the cross-platform customer app.',
        ],
      },
      {
        when: 'Sep 2022 — Dec 2023',
        title: 'Android Development Intern',
        org: 'Brototype · Kottayam',
        points: [
          'Intensive hands-on training in Android development, Kotlin and software fundamentals — the foundation for building production apps.',
        ],
      },
    ],
  },
  {
    icon: 'i-cap',
    heading: 'Education',
    items: [
      {
        when: 'Jul 2019 — Jul 2022',
        title: 'B.Sc. in Computer Science',
        org: 'College of Applied Sciences (IHRD), Puthuppally',
        points: [
          'Core foundations in computer science, data structures and algorithms, and object-oriented programming.',
        ],
      },
      {
        when: 'Focus areas',
        title: 'Beyond the classroom',
        org: 'Self-driven learning',
        points: [
          'Deepening Android architecture, real-time GraphQL, and full-stack delivery through shipping real products.',
        ],
      },
    ],
  },
]
