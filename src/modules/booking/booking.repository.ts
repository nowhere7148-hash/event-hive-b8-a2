import {pool} from "../../config/db.js";
import {BookingRuleError} from "./booking.errors.js";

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

export interface BookingWithEventRow {
  id: string;
  event_id: string;
  attendee_id: string;
  tickets_booked: number;
  total_price: string;
  status: string;
  created_at: Date;
  updated_at: Date;
  event_title: string;
  event_date: Date;
  event_location: string;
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

  },

  async getUserBookings(userId: string): Promise<BookingWithEventRow[]> {
    const result = await pool.query<BookingWithEventRow>(
      `SELECT b.*, e.title AS event_title, e.date AS event_date, e.location AS event_location
       FROM bookings b
       JOIN events e ON b.event_id = e.id
       WHERE b.attendee_id = $1
       ORDER BY b.created_at DESC`,
      [userId]
    );
    return result.rows;
  },

  async getBookingById(id: string): Promise<BookingRow | null> {
    const result = await pool.query<BookingRow>(
      "SELECT * FROM bookings WHERE id = $1",
      [id]
    );
    return result.rows[0] ?? null;
  },

  async cancelBooking(bookingId: string): Promise<BookingRow> {

      const bookingResult = await pool.query<BookingRow>(
        "SELECT * FROM bookings WHERE id = $1 FOR UPDATE",
        [bookingId]
      );
      const booking = bookingResult.rows[0];
      if (!booking) {
        throw new BookingRuleError("NOT_FOUND");
      }

      if (booking.status === "cancelled") {
        throw new BookingRuleError("ALREADY_CANCELLED");
      }

      const eventResult = await pool.query<{ date: Date }>(
        "SELECT date FROM events WHERE id = $1 FOR UPDATE",
        [booking.event_id]
      );
      const event = eventResult.rows[0];
      if (!event) {
        throw new BookingRuleError("EVENT_NOT_FOUND");
      }

      if (new Date(event.date).getTime() <= Date.now()) {
        throw new BookingRuleError("EVENT_PASSED");
      }

      await pool.query(
        "UPDATE events SET available_seats = available_seats + $1, updated_at = NOW() WHERE id = $2",
        [booking.tickets_booked, booking.event_id]
      );

      const updatedResult = await pool.query<BookingRow>(
        "UPDATE bookings SET status = 'cancelled', updated_at = NOW() WHERE id = $1 RETURNING *",
        [bookingId]
      );

      const updated = updatedResult.rows[0];
      if (!updated) {
        throw new Error('failed updated')
      }
      return updated
  }
}