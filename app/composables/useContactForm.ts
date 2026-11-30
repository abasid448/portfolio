const EMAILJS_CONFIG = {
  publicKey: 'inz06OuVh52kYt_Lt',
  serviceId: 'service_ia62zk5',
  templateId: 'template_ltc10hk',
  autoReplyTemplateId: 'template_qqjz3kd',
}

declare global {
  interface Window {
    emailjs?: {
      init: (opts: { publicKey: string }) => void
      send: (serviceId: string, templateId: string, params: Record<string, string>) => Promise<unknown>
    }
  }
}

type NoteColor = 'gold' | 'red' | 'ok'

export function useContactForm() {
  const name = ref('')
  const email = ref('')
  const message = ref('')
  const company = ref('') // honeypot — real users never fill this in
  const submitting = ref(false)
  const note = ref('')
  const noteColor = ref<NoteColor>('gold')

  const COLORS: Record<NoteColor, string> = {
    gold: '#c6a15b',
    red: '#e0736b',
    ok: '#9ec7a0',
  }

  function setNote(msg: string, color: NoteColor) {
    note.value = msg
    noteColor.value = color
  }

  function emailValid(v: string) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
  }

  function mailtoFallback() {
    const subject = encodeURIComponent(`Portfolio enquiry from ${name.value}`)
    const body = encodeURIComponent(`${message.value}\n\n— ${name.value}\n${email.value}`)
    window.location.href = `mailto:theabdulbasid@gmail.com?subject=${subject}&body=${body}`
  }

  async function submit() {
    if (company.value.trim()) return // silently drop bot submissions

    if (!name.value.trim() || !email.value.trim() || !message.value.trim()) {
      setNote('Please fill in your name, email and message.', 'red')
      return
    }
    if (!emailValid(email.value.trim())) {
      setNote('Please enter a valid email address.', 'red')
      return
    }

    const isSet = (v: string) => Boolean(v) && !/^YOUR_/.test(v)
    const hasNotif = isSet(EMAILJS_CONFIG.templateId)
    const hasAutoReply = isSet(EMAILJS_CONFIG.autoReplyTemplateId)
    const ready = window.emailjs && isSet(EMAILJS_CONFIG.publicKey) && isSet(EMAILJS_CONFIG.serviceId) && (hasNotif || hasAutoReply)

    if (!ready || !window.emailjs) {
      setNote('Opening your email app…', 'gold')
      mailtoFallback()
      return
    }

    const params = {
      name: name.value,
      email: email.value,
      message: message.value,
      reply_to: email.value,
      to_email: 'theabdulbasid@gmail.com',
      title: `Portfolio enquiry from ${name.value}`,
    }

    try {
      submitting.value = true
      setNote('Sending…', 'gold')
      window.emailjs.init({ publicKey: EMAILJS_CONFIG.publicKey })

      const sends: Promise<unknown>[] = []
      if (hasNotif) sends.push(window.emailjs.send(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.templateId, params))
      if (hasAutoReply) sends.push(window.emailjs.send(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.autoReplyTemplateId, params))
      await Promise.all(sends)

      name.value = ''
      email.value = ''
      message.value = ''
      setNote('Message sent — thank you! Check your inbox for a reply.', 'ok')
    } catch {
      setNote("Couldn't send right now — opening your email app instead…", 'red')
      mailtoFallback()
    } finally {
      submitting.value = false
    }
  }

  return { name, email, message, company, submitting, note, noteColor, COLORS, submit }
}
