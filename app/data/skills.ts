export interface SkillCategory {
  id: string
  icon: string
  label: string
  boldLabel?: string
  count: number
  index: string
  skills: { name: string; tip: string }[]
}

export const skillCategories: SkillCategory[] = [
  {
    id: 'p-android',
    icon: 'i-mobile',
    label: 'Android',
    boldLabel: 'Native',
    count: 10,
    index: '01',
    skills: [
      { name: 'Kotlin', tip: 'Modern, concise JVM language — my primary language for Android.' },
      { name: 'Jetpack Compose', tip: 'Declarative UI toolkit for building native Android interfaces.' },
      { name: 'Material 3', tip: "Google's latest Material Design system for consistent UI." },
      { name: 'Hilt (DI)', tip: 'Compile-time dependency injection built on Dagger.' },
      { name: 'Coroutines & Flow', tip: "Kotlin's async concurrency and reactive data streams." },
      { name: 'Room', tip: 'On-device SQLite persistence with compile-time query checks.' },
      { name: 'DataStore', tip: 'Typed, modern local storage — replaces SharedPreferences.' },
      { name: 'Navigation Compose', tip: 'Type-safe in-app navigation between Compose screens.' },
      { name: 'Coil', tip: 'Fast, Kotlin-first image loading for Compose.' },
      { name: 'Maps Compose', tip: 'Google Maps SDK integrated into Jetpack Compose.' },
    ],
  },
  {
    id: 'p-web',
    icon: 'i-globe',
    label: 'Web',
    boldLabel: 'Frontend',
    count: 8,
    index: '02',
    skills: [
      { name: 'React', tip: 'Component-based library for building web UIs.' },
      { name: 'Next.js (App Router)', tip: 'React framework with SSR, routing and the App Router.' },
      { name: 'TypeScript', tip: 'Typed superset of JavaScript for safer, scalable code.' },
      { name: 'Tailwind CSS', tip: 'Utility-first CSS framework for rapid, consistent styling.' },
      { name: 'shadcn/ui', tip: 'Accessible, composable React components built on Radix.' },
      { name: 'Radix UI', tip: 'Unstyled, accessible UI primitives for React.' },
      { name: 'Framer Motion', tip: 'Production-ready animation library for React.' },
      { name: 'GSAP', tip: 'High-performance JavaScript animation library.' },
    ],
  },
  {
    id: 'p-backend',
    icon: 'i-server',
    label: 'Backend',
    boldLabel: 'APIs',
    count: 8,
    index: '03',
    skills: [
      { name: 'Node.js', tip: 'JavaScript runtime for building server-side apps.' },
      { name: 'Express', tip: 'Minimal, fast web framework for Node.js.' },
      { name: 'Apollo GraphQL', tip: 'GraphQL server & client for typed, efficient APIs.' },
      { name: 'Ktor', tip: 'Kotlin framework for async servers and clients.' },
      { name: 'REST', tip: 'Resource-based HTTP API architecture.' },
      { name: 'graphql-ws', tip: 'WebSocket protocol for real-time GraphQL subscriptions.' },
      { name: 'JWT', tip: 'JSON Web Tokens for stateless authentication.' },
      { name: 'RBAC', tip: 'Role-based access control for authorization.' },
    ],
  },
  {
    id: 'p-cross',
    icon: 'i-layers',
    label: 'Cross-Platform',
    count: 4,
    index: '04',
    skills: [
      { name: 'React Native', tip: 'Build native iOS & Android apps with React.' },
      { name: 'Expo', tip: 'Toolchain & runtime that speeds up React Native builds.' },
      { name: 'Reanimated', tip: 'Smooth, high-performance animations for React Native.' },
      { name: 'Apollo Client', tip: 'GraphQL client with caching for apps.' },
    ],
  },
  {
    id: 'p-data',
    icon: 'i-database',
    label: 'Databases',
    boldLabel: 'Cloud',
    count: 7,
    index: '05',
    skills: [
      { name: 'MongoDB', tip: 'NoSQL document database for flexible data.' },
      { name: 'Mongoose', tip: 'Elegant object data modeling (ODM) for MongoDB.' },
      { name: 'Redis', tip: 'In-memory store for caching and real-time data.' },
      { name: 'Room', tip: 'On-device SQLite database for Android.' },
      { name: 'AWS (S3, DynamoDB)', tip: 'Cloud object storage (S3) and NoSQL database (DynamoDB).' },
      { name: 'Firebase', tip: "Google's backend platform — auth, messaging, analytics." },
      { name: 'Sentry', tip: 'Real-time error monitoring and crash reporting.' },
    ],
  },
  {
    id: 'p-concepts',
    icon: 'i-link',
    label: 'Integrations',
    boldLabel: 'Concepts',
    count: 8,
    index: '06',
    skills: [
      { name: 'Razorpay', tip: 'Payment gateway integration for India.' },
      { name: 'Cashfree', tip: 'Payments & payouts gateway for India.' },
      { name: 'FCM Push', tip: 'Firebase Cloud Messaging for push notifications.' },
      { name: 'Twilio', tip: 'APIs for SMS, voice and messaging.' },
      { name: 'DSA', tip: 'Data structures & algorithms — the problem-solving core.' },
      { name: 'SOLID', tip: 'Five principles for maintainable object-oriented design.' },
      { name: 'Clean Architecture', tip: 'Layered architecture that separates concerns cleanly.' },
      { name: 'MVVM', tip: 'Model-View-ViewModel UI architecture pattern.' },
    ],
  },
]
