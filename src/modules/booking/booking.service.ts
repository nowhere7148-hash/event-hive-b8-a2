import type {CreateBookingInput} from "./booking.schema";
import {bookingRepository, type BookingRow} from "./booking.repository";
import {type BookingRuleCode, BookingRuleError} from "./booking.errors";
import {AppError} from "../../utils/app.error";

const formatBooking = (booking: BookingRow) => {
  return {
    id: booking.id,
    event_id: booking.event_id,
    attendee_id: booking.attendee_id,
    tickets_booked: booking.tickets_booked,
    total_price: Number(booking.total_price).toFixed(2),
    status: booking.status,
    created_at: booking.created_at,
    updated_at: booking.updated_at,
  }
}

const BOOKING_RULE_ERRORS: Record<
  BookingRuleCode,
  { status: number; message: string }
> = {
  EVENT_NOT_FOUND: { status: 404, message: "Event not found" },
  OWN_EVENT: { status: 403, message: "Organizers cannot book their own events" },
  EVENT_PASSED: { status: 400, message: "Event has already passed" },
  INSUFFICIENT_SEATS: {
    status: 400,
    message: "Insufficient available seats for this event",
  },
  NOT_FOUND: { status: 404, message: "Booking not found" },
  ALREADY_CANCELLED: { status: 409, message: "Booking is already cancelled" },
}

const toAppError = (code: BookingRuleCode): AppError => {
  const { status, message } = BOOKING_RULE_ERRORS[code];
  return new AppError(status, message);
}

export const bookingService = {
  async createBooking(data: CreateBookingInput, userId: string) {
   try {
     const booking = await bookingRepository.createBooking({
       event_id: data.event_id,
       attendee_id: userId,
       tickets_booked: data.tickets_booked,
     })
     return formatBooking(booking)
   } catch (error) {
     if (error instanceof BookingRuleError) {
       throw toAppError(error.code)
     }
     throw error
   }
  }
}