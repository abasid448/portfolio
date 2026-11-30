/**
 * Who I am and how to reach me. The single source for identity details: components read
 * from here instead of repeating an email address or profile URL.
 */
export const site = {
  name: 'Abdul Basid',
  role: 'Android developer',
  description:
    'Android developer in Kerala, India, building native apps with Kotlin and Jetpack Compose on a multi-module Clean Architecture.',
  location: {
    area: 'Athirampuzha',
    city: 'Kottayam',
    region: 'Kerala',
    country: 'India',
  },
  timeZone: 'Asia/Kolkata',
  timeZoneLabel: 'IST',
  utcOffsetLabel: 'UTC+5:30',
  email: 'theabdulbasid@gmail.com',
  phone: {
    display: '+91 73068 78565',
    href: 'tel:+917306878565',
  },
  profiles: [
    { id: 'github', label: 'GitHub', handle: 'abasid448', href: 'https://github.com/abasid448' },
    { id: 'linkedin', label: 'LinkedIn', handle: 'abdul-bazzi', href: 'https://www.linkedin.com/in/abdul-bazzi' },
  ],
  resume: {
    path: '/Abdul_Basid_Resume.pdf',
    label: 'Résumé',
    detail: 'PDF, 293 KB',
  },
  availability: {
    open: true,
    label: 'Open to opportunities',
  },
  portrait: {
    cloudinaryId: 'v1783626932/abdulbasid_grwfgx.png',
    width: 1122,
    height: 1402,
    alt: 'Portrait of Abdul Basid',
    caption: 'Abdul Basid, Kottayam',
  },
} as const

export type ProfileId = (typeof site.profiles)[number]['id']

export function profile(id: ProfileId) {
  const found = site.profiles.find((p) => p.id === id)
  if (!found) throw new Error(`Unknown profile: ${id}`)
  return found
}
