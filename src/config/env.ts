import "dotenv/config"
import type {SignOptions} from "jsonwebtoken";

interface Env {
  port: number,
  database_url: string | undefined,
  jwtSecret: string,
  jwtExpiresIn: SignOptions["expiresIn"],
  keepAliveUrl: string | undefined,
  keepAliveIntervalMs: number
}

const DEFAULT_KEEP_ALIVE_INTERVAL_MS = 5 * 60 * 1000

const parseKeepAliveInterval = (): number => {
  const value = Number(process.env.KEEP_ALIVE_INTERVAL_MS)
  return Number.isFinite(value) && value >= 60_000
    ? value
    : DEFAULT_KEEP_ALIVE_INTERVAL_MS
}

export const env: Env = {
  port: Number(process.env.PORT || 8000),
  database_url: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET as string,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  // RENDER_EXTERNAL_URL is injected automatically by Render for web services.
  keepAliveUrl: process.env.KEEP_ALIVE_URL || process.env.RENDER_EXTERNAL_URL,
  keepAliveIntervalMs: parseKeepAliveInterval()
}
