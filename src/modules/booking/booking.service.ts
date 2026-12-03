import type {CreateBookingInput} from "./booking.schema.js";
import {bookingRepository, type BookingRow} from "./booking.repository.js";
import {type BookingRuleCode, BookingRuleError} from "./booking.errors.js";
import {AppError} from "../../utils/app.error.js";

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
  },
  async getUserBookings(userId: string) {
    const bookings = await bookingRepository.getUserBookings(userId);
    return bookings.map((b) => ({
      id: b.id,
      event: {
        id: b.event_id,
        title: b.event_title,
        date: b.event_date,
        location: b.event_location,
      },
      tickets_booked: b.tickets_booked,
      total_price: Number(b.total_price).toFixed(2),
      status: b.status,
      created_at: b.created_at
    }));
  },

  async cancelBooking(id: string, userId: string) {
    const booking = await bookingRepository.getBookingById(id);
    if (!booking) {
      throw new AppError(404, "Booking not found");
    }

    if (booking.attendee_id !== userId) {
      throw new AppError(403, "Booking belongs to another user");
    }

    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking is already cancelled");
    }

    try {
      const cancelled = await bookingRepository.cancelBooking(id);
      return formatBooking(cancelled);
    } catch (error) {
      if (error instanceof BookingRuleError) {
        throw toAppError(error.code);
      }
      throw error;
    }
  }
}