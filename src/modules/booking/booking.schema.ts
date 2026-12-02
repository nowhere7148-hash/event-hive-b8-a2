import {z} from "zod";


export const createBookingSchema = z.object({
  event_id: z.uuid("Event id must be a valid UUID"),
  tickets_booked: z.number().int().positive("Tickets booked must be greater than 0"),
})

export const bookingIdParamSchema = z.object({
  id: z.uuid("Invalid booking id"),
})

export type CreateBookingInput = z.infer<typeof createBookingSchema>