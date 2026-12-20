const preloadPromises = new Map<string, Promise<void>>()

export function isFastConnection(): boolean {
  const nav = navigator as Navigator & {
    connection?: {
      saveData?: boolean
      effectiveType?: string
    }
    mozConnection?: { saveData?: boolean; effectiveType?: string }
    webkitConnection?: { saveData?: boolean; effectiveType?: string }
  }
  const conn =
    nav.connection ?? nav.mozConnection ?? nav.webkitConnection
  if (!conn) return true
  if (conn.saveData) return false
  const slow = new Set(['slow-2g', '2g'])
  if (conn.effectiveType && slow.has(conn.effectiveType)) return false
  return true
}

/** Fetch + decode a hero image so the first expand hits cache/decoded pixels. */
export function preloadHeroSrc(src: string): Promise<void> {
  const existing = preloadPromises.get(src)
  if (existing) return existing

  const promise = new Promise<void>((resolve) => {
    const img = new Image()
    const finish = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(() => resolve()).catch(() => resolve())
        return
      }
      resolve()
    }
    img.onload = finish
    img.onerror = () => resolve()
    img.src = src
  })

  preloadPromises.set(src, promise)
  return promise
}

export function scheduleIdleWork(task: () => void, timeoutMs = 4000) {
  if (typeof requestIdleCallback === 'function') {
    const id = requestIdleCallback(task, { timeout: timeoutMs })
    return () => cancelIdleCallback(id)
  }
  const id = window.setTimeout(task, Math.min(timeoutMs, 2000))
  return () => clearTimeout(id)
}