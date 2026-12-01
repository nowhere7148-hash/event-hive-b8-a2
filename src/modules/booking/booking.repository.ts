import {pool} from "../../config/db";
import {BookingRuleError} from "./booking.errors";

export interface CreateBookingData {
  event_id: string
  attendee_id: string
  tickets_booked: number
}

export interface BookingRow {
  id: string
  event_id: string
  attendee_id: string
  tickets_booked: number
  total_price: string
  status: string
  created_at: Date
  updated_at: Date
}

export interface EventForBookingRow {
  id: string;
  date: Date;
  available_seats: number;
  price: string;
  organizer_id: string;
}

export const bookingRepository = {
  async createBooking(data: CreateBookingData): Promise<BookingRow> {
    const eventResult = await pool.query<EventForBookingRow>(
      `SELECT id, date, available_seats, price, organizer_id FROM events WHERE id = $1`, [data.event_id]
    )
    const event = eventResult.rows[0]
    if (!event) {
      throw new BookingRuleError("EVENT_NOT_FOUND")
    }
    if (event.organizer_id === data.attendee_id) {
      throw new BookingRuleError("OWN_EVENT");
    }

    if (event.date.getTime() <= Date.now()) {
      throw new BookingRuleError("EVENT_PASSED");
    }

    if (event.available_seats < data.tickets_booked) {
      throw new BookingRuleError("INSUFFICIENT_SEATS");
    }
    const totalPrice = Number(event.price) * data.tickets_booked
    await pool.query(
      "UPDATE events SET available_seats = available_seats - $1, updated_at = NOW() WHERE id = $2",
      [data.tickets_booked, data.event_id]
    )
    const bookingResult = await pool.query<BookingRow>(
      `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at)
         VALUES ($1, $2, $3, $4, 'confirmed', NOW(), NOW())
         RETURNING *`,
      [data.event_id, data.attendee_id, data.tickets_booked, totalPrice]
    )
    const booking = bookingResult.rows[0]
    if (!booking) {
      throw new Error('Failed booking')
    }
    return booking

  }
}