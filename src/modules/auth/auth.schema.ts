import {z} from "zod";

const ROLES = ['attendee', 'organizer'] as const

const emptyToUndefined = (value: unknown) =>
  value === undefined || value === null || value === '' ? undefined : value

const roleSchema = z
.enum(ROLES, { error: "Role must be attendee or organizer" })
.default("attendee")

const emailField = z
.string()
.trim()
.toLowerCase()
.min(1, "Email is required")
.pipe(z.email({ error: "Invalid email format" }))

export const signupSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  email: emailField,
  password: z.string().min(1, 'Password is required'),
  role: z.preprocess(emptyToUndefined, roleSchema)
})

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Password is required")
})

export type SignupInput = z.infer<typeof signupSchema>
export type LoginInput = z.infer<typeof loginSchema>