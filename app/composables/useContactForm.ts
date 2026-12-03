import { site } from '~/data/site'

/**
 * EmailJS sends straight from the browser: no backend. The public key is meant to be
 * public; the account's allowed-origins list is what restricts its use (see README).
 * One submit sends two emails: a notification to me and an auto-reply to the sender.
 */
const EMAILJS_CONFIG = {
  sdkUrl: 'https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js',
  publicKey: 'inz06OuVh52kYt_Lt',
  serviceId: 'service_ia62zk5',
  templateId: 'template_ltc10hk',
  autoReplyTemplateId: 'template_qqjz3kd',
}

/** How long to wait for the SDK before falling back to the visitor's mail app. */
const SDK_TIMEOUT_MS = 8000

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface EmailJs {
  init: (options: { publicKey: string }) => void
  send: (serviceId: string, templateId: string, params: Record<string, string>) => Promise<unknown>
}

declare global {
  interface Window {
    emailjs?: EmailJs
  }
}

export type ContactField = 'name' | 'email' | 'message'
export type ContactStatus = 'idle' | 'invalid' | 'sending' | 'sent' | 'fallback'

const MESSAGES = {
  required: {
    name: 'Add your name.',
    email: 'Add your email address.',
    message: 'Write a message.',
  },
  invalidEmail: 'That email address looks incomplete.',
  invalid: 'Some fields need attention.',
  sending: 'Sending…',
  sent: 'Sent, thank you. A confirmation is on its way to your inbox.',
  fallback: 'Couldn’t send from here, so your email app is opening with the message filled in.',
} as const

export function useContactForm() {
  const values = reactive({ name: '', email: '', message: '', company: '' })
  const errors = reactive<Partial<Record<ContactField, string>>>({})
  const status = ref<ContactStatus>('idle')
  const statusMessage = ref('')

  let sdk: Promise<EmailJs> | undefined

  /** Start loading the SDK. Called on first focus inside the form, so it's usually ready by submit. */
  function preload(): Promise<EmailJs> {
    sdk ??= loadScript(EMAILJS_CONFIG.sdkUrl, SDK_TIMEOUT_MS).then(() => {
      if (!window.emailjs) throw new Error('EmailJS did not initialise')
      return window.emailjs
    })
    sdk.catch(() => {
      sdk = undefined
    })
    return sdk
  }

  function validate(): boolean {
    for (const field of ['name', 'email', 'message'] as const) {
      errors[field] = values[field].trim() ? undefined : MESSAGES.required[field]
    }
    if (!errors.email && !EMAIL_PATTERN.test(values.email.trim())) {
      errors.email = MESSAGES.invalidEmail
    }
    return !errors.name && !errors.email && !errors.message
  }

  function mailtoHref(): string {
    const subject = encodeURIComponent(`Portfolio enquiry from ${values.name}`)
    const body = encodeURIComponent(`${values.message}\n\n— ${values.name}\n${values.email}`)
    return `mailto:${site.email}?subject=${subject}&body=${body}`
  }

  /** Returns false when validation fails, so the caller can move focus to the first error. */
  async function submit(): Promise<boolean> {
    // The honeypot: people never see this field, bots fill it. Drop silently.
    if (values.company.trim()) return true

    if (!validate()) {
      status.value = 'invalid'
      statusMessage.value = MESSAGES.invalid
      return false
    }

    status.value = 'sending'
    statusMessage.value = MESSAGES.sending
    const params = {
      name: values.name,
      email: values.email,
      message: values.message,
      reply_to: values.email,
      to_email: site.email,
      title: `Portfolio enquiry from ${values.name}`,
    }

    try {
      const emailjs = await preload()
      emailjs.init({ publicKey: EMAILJS_CONFIG.publicKey })
      await Promise.all([
        emailjs.send(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.templateId, params),
        emailjs.send(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.autoReplyTemplateId, params),
      ])
      values.name = ''
      values.email = ''
      values.message = ''
      status.value = 'sent'
      statusMessage.value = MESSAGES.sent
    } catch {
      status.value = 'fallback'
      statusMessage.value = MESSAGES.fallback
      window.location.href = mailtoHref()
    }
    return true
  }

  return { values, errors, status, statusMessage, preload, submit }
}
