export const ROLES = ["attendee", "organizer"] as const

export type UserRole = (typeof ROLES)[number]

export interface AuthUser {
  id: string
  role: UserRole
}
