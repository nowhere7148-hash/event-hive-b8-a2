import type {PoolClient} from "pg";
import {pool} from "../../config/db.js";
import {BookingRuleError} from "./booking.errors.js";

const adjustAvailableSeats = async (
  client: PoolClient,
  eventId: string,
  delta: number
): Promise<boolean> => {
  const result = await client.query(
    `UPDATE events
     SET available_seats = available_seats + $1, updated_at = NOW()
     WHERE id = $2
       AND available_seats + $1 >= 0
       AND available_seats + $1 <= total_seats
     RETURNING id`,
    [delta, eventId]
  )
  return result.rowCount === 1
}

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
  id: string
  date: Date
  available_seats: number
  price: string
  organizer_id: string
}

export interface BookingWithEventRow {
  id: string
  event_id: string
  attendee_id: string
  tickets_booked: number
  total_price: string
  status: string
  created_at: Date
  updated_at: Date
  event_title: string
  event_date: Date
  event_location: string
}

export const bookingRepository = {
  async createBooking(data: CreateBookingData): Promise<BookingRow> {
    const client = await pool.connect()
    try {
      await client.query("BEGIN")

      const eventResult = await client.query<EventForBookingRow>(
        `SELECT id, date, available_seats, price, organizer_id
         FROM events
         WHERE id = $1
         FOR UPDATE`,
        [data.event_id]
      )
      const event = eventResult.rows[0]
      if (!event) {
        throw new BookingRuleError("EVENT_NOT_FOUND")
      }
      if (event.organizer_id === data.attendee_id) {
        throw new BookingRuleError("OWN_EVENT")
      }
      if (event.date.getTime() <= Date.now()) {
        throw new BookingRuleError("EVENT_PASSED")
      }
      if (event.available_seats < data.tickets_booked) {
        throw new BookingRuleError("INSUFFICIENT_SEATS")
      }

      const seatsAdjusted = await adjustAvailableSeats(
        client,
        data.event_id,
        -data.tickets_booked
      )
      if (!seatsAdjusted) {
        throw new BookingRuleError("INSUFFICIENT_SEATS")
      }

      const totalPrice = Number(event.price) * data.tickets_booked
      const bookingResult = await client.query<BookingRow>(
        `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at)
         VALUES ($1, $2, $3, $4, 'confirmed', NOW(), NOW())
         RETURNING *`,
        [data.event_id, data.attendee_id, data.tickets_booked, totalPrice]
      )
      const booking = bookingResult.rows[0]
      if (!booking) {
        throw new Error("Failed booking")
      }

      await client.query("COMMIT")
      return booking
    } catch (error) {
      await client.query("ROLLBACK").catch(() => undefined)
      throw error
    } finally {
      client.release()
    }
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
    return result.rows
  },

  async getBookingById(id: string): Promise<BookingRow | null> {
    const result = await pool.query<BookingRow>(
      `SELECT * FROM bookings WHERE id = $1`,
      [id]
    )
    return result.rows[0] ?? null
  },

  async cancelBooking(bookingId: string): Promise<BookingRow> {
    const client = await pool.connect()
    try {
      await client.query("BEGIN")

      const bookingResult = await client.query<BookingRow>(
        `SELECT * FROM bookings WHERE id = $1 FOR UPDATE`,
        [bookingId]
      )
      const booking = bookingResult.rows[0]
      if (!booking) {
        throw new BookingRuleError("NOT_FOUND")
      }
      if (booking.status === "cancelled") {
        throw new BookingRuleError("ALREADY_CANCELLED")
      }

      const eventResult = await client.query<{ date: Date }>(
        `SELECT date FROM events WHERE id = $1 FOR UPDATE`,
        [booking.event_id]
      )
      const event = eventResult.rows[0]
      if (!event) {
        throw new BookingRuleError("EVENT_NOT_FOUND")
      }
      if (event.date.getTime() <= Date.now()) {
        throw new BookingRuleError("EVENT_PASSED")
      }

      const seatsAdjusted = await adjustAvailableSeats(
        client,
        booking.event_id,
        booking.tickets_booked
      )
      if (!seatsAdjusted) {
        throw new Error("Unable to restore available seats")
      }

      const updatedResult = await client.query<BookingRow>(
        `UPDATE bookings
         SET status = 'cancelled', updated_at = NOW()
         WHERE id = $1
         RETURNING *`,
        [bookingId]
      )
      const updated = updatedResult.rows[0]
      if (!updated) {
        throw new Error("Failed to cancel booking")
      }

      await client.query("COMMIT")
      return updated
    } catch (error) {
      await client.query("ROLLBACK").catch(() => undefined)
      throw error
    } finally {
      client.release()
    }
  }
}