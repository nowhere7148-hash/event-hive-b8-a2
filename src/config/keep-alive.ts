import {env} from "./env.js";

const PING_TIMEOUT_MS = 15_000

let timer: NodeJS.Timeout | undefined
let inFlight = false

const pingHealth = async (baseUrl: string): Promise<void> => {
  if (inFlight) return
  inFlight = true
  try {
    const response = await fetch(`${baseUrl.replace(/\/+$/, '')}/health`, {
      signal: AbortSignal.timeout(PING_TIMEOUT_MS)
    })
    if (!response.ok) {
      console.warn(`[keep-alive] /health responded ${response.status}`)
    }
  } catch (error) {
    console.warn('[keep-alive] /health request failed:', error instanceof Error ? error.message : error)
  } finally {
    inFlight = false
  }
}

/**
 * Periodically pings this service's own /health endpoint.
 *
 * Render (and similar hosts) stop free instances after ~15 minutes without
 * traffic. A sleeping process cannot wake itself, so this only prevents an
 * already-running instance from going idle. Cold starts after a deploy or a
 * platform restart are still expected.
 */
export const startKeepAlive = (): void => {
  const url = env.keepAliveUrl
  if (!url || timer) return

  timer = setInterval(() => void pingHealth(url), env.keepAliveIntervalMs)
  timer.unref()

  const minutes = Math.round(env.keepAliveIntervalMs / 60_000)
  console.log(`[keep-alive] pinging ${url.replace(/\/+$/, '')}/health every ${minutes}m`)
  void pingHealth(url)
}

export const stopKeepAlive = (): void => {
  if (!timer) return
  clearInterval(timer)
  timer = undefined
}
