import "dotenv/config"

interface Env {
  port: number,
  database_url: string | undefined
}

export const env: Env = {
  port: Number(process.env.PORT || 8000),
  database_url: process.env.DATABASE_URL
}