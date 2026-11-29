import "dotenv/config"
import type {SignOptions} from "jsonwebtoken";

interface Env {
  port: number,
  database_url: string | undefined,
  jwtSecret: string,
  jwtExpiresIn: SignOptions["expiresIn"]
}

export const env: Env = {
  port: Number(process.env.PORT || 8000),
  database_url: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET as string,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN as SignOptions["expiresIn"]
}
