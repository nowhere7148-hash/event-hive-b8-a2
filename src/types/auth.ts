export type UserRole = "attendee" | "organizer"

export interface AuthUser {
  id: string
  role: UserRole
}