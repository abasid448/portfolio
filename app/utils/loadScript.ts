const inflight = new Map<string, Promise<void>>()

/**
 * Load a classic script once, on demand. Concurrent callers share one request. A failed or
 * timed-out load is forgotten, so a later call can retry.
 */
export function loadScript(src: string, timeoutMs: number): Promise<void> {
  const existing = inflight.get(src)
  if (existing) return existing

  const promise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = src
    script.async = true

    const fail = (reason: string) => {
      clearTimeout(timer)
      inflight.delete(src)
      script.remove()
      reject(new Error(`${reason}: ${src}`))
    }
    const timer = setTimeout(() => fail('Timed out loading script'), timeoutMs)

    script.addEventListener('load', () => {
      clearTimeout(timer)
      resolve()
    })
    script.addEventListener('error', () => fail('Failed to load script'))
    document.head.append(script)
  })

  inflight.set(src, promise)
  return promise
}
