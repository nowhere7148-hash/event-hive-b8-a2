import {pool} from "./db";

const schemaStatements: string[] = [`
 CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'attendee'
      CHECK (role IN ('attendee', 'organizer')),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
  )
`]

export const initDatabase = async (): Promise<void> => {
  for (const statement of schemaStatements) {
    await pool.query(statement);
  }
}