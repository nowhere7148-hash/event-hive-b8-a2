import {z} from "zod";

const dateField = z.iso.datetime({ error: "Invalid date format" })

export const createEventSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  description: z.string().trim().min(1, "Description is required"),
  category: z.string().trim().min(1, "Category is required"),
  date: dateField,
  location: z.string().trim().min(1, "Location is required"),
  total_seats: z.number().int().positive("Total seats must be greater than 0"),
  price: z.number().min(0, "Price must be 0 or greater"),
})

export const eventListQuerySchema = z.object({
  search: z
  .string()
  .trim()
  .optional()
  .transform(value => (value && value.length > 0 ? value : undefined))
})

export const updateEventSchema = z
.object({
  title: z.string().trim().min(1, "Title must be a non-empty string").optional(),
  description: z.string().trim().min(1, "Description must be a non-empty string").optional(),
  category: z.string().trim().min(1, "Category must be a non-empty string").optional(),
  date: dateField.optional(),
  location: z.string().trim().min(1, "Location must be a non-empty string").optional(),
  total_seats: z.number().int().positive("Total seats must be greater than 0").optional(),
  price: z.number().min(0, "Price must be 0 or greater").optional(),
})
.refine(data => Object.keys(data).length > 0, {
  message: "At least one field is required to update",
})

export const eventIdParamSchema = z.object({
  id: z.uuid("Invalid event id"),
})


export type CreateEventInput = z.infer<typeof createEventSchema>
export type EventListQuery = z.infer<typeof eventListQuerySchema>
export type UpdateEventInput = z.infer<typeof updateEventSchema>