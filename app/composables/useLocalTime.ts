const MINUTE_MS = 60_000

/**
 * The current time in `timeZone` as HH:MM, refreshed on each minute boundary.
 * Null until mounted: a static build can't know the time, and rendering one would mislead.
 */
export function useLocalTime(timeZone: string) {
  const time = ref<string | null>(null)
  let timer: ReturnType<typeof setTimeout> | undefined

  const format = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone,
  })

  function tick() {
    time.value = format.format(new Date())
    timer = setTimeout(tick, MINUTE_MS - (Date.now() % MINUTE_MS))
  }

  onMounted(tick)
  onBeforeUnmount(() => clearTimeout(timer))

  return time
}
