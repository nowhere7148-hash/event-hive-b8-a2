import type {PoolClient} from "pg";
import {pool} from "../../config/db.js";
import {EventRuleError} from "./event.errors.js";

interface CreateEventData {
  title: string
  description: string
  category: string
  date: string
  location: string
  total_seats: number
  price: number
  organizer_id: string
}

export interface EventRow {
  id: string
  title: string
  description: string
  category: string
  date: Date
  location: string
  total_seats: number
  available_seats: number
  price: string
  organizer_id: string
  created_at: Date
  updated_at: Date
}

export interface EventWithOrganizerRow extends EventRow {
  organizer_name: string;
  organizer_email: string;
}

export interface EventUpdateFields {
  title?: string | undefined
  description?: string | undefined
  category?: string | undefined
  date?: string | undefined
  location?: string | undefined
  total_seats?: number | undefined
  available_seats?: number | undefined
  price?: number | undefined
}

const EVENT_UPDATABLE_COLUMNS: ReadonlySet<keyof EventUpdateFields> = new Set([
  "title",
  "description",
  "category",
  "date",
  "location",
  "total_seats",
  "available_seats",
  "price",
])

export const eventRepository = {
  async createEvent(data: CreateEventData): Promise<EventRow> {
    const result = await pool.query<EventRow>(`
    INSERT INTO events                                       
    (title, description, category, date, location, total_seats, available_seats, price, organizer_id, created_at, updated_at)          
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8, NOW(), NOW()) RETURNING *`,
      [
        data.title,
        data.description,
        data.category,
        data.date,
        data.location,
        data.total_seats,
        data.price,
        data.organizer_id,
      ]
    )
    const eventData = result.rows[0]
    if (!eventData) {
      throw new Error('Failed to create event')
    }
    return eventData
  },
  async getAllEvents(search?: string): Promise<EventRow[]> {
    if (search) {
      const searchValue = `%${search}%`;
      const result = await pool.query<EventRow>(
        `SELECT *
         FROM events
         WHERE title ILIKE $1
            OR description ILIKE $1
         ORDER BY created_at DESC`,
        [searchValue]
      );
      return result.rows
    }
    const result = await pool.query<EventRow>(
      `SELECT * FROM events ORDER BY created_at DESC`
    );
    return result.rows
  },
  async getEventWithOrganizerById(id: string): Promise<EventWithOrganizerRow | null> {
    const result = await pool.query<EventWithOrganizerRow>(
      `SELECT e.*, u.name AS organizer_name, u.email AS organizer_email
       FROM events e
                JOIN users u ON e.organizer_id = u.id
       WHERE e.id = $1`,
      [id]
    )
    return result.rows[0] ?? null
  },
  async getEventById(id: string): Promise<EventRow | null> {
    const result = await pool.query<EventRow>(
      `SELECT * FROM events WHERE id = $1`,
      [id]
    );
    return result.rows[0] ?? null
  },
  async updateEvent(
    id: string,
    fields: EventUpdateFields
  ): Promise<EventRow | null> {
    const fieldsToWrite: EventUpdateFields = { ...fields }
    const client = await pool.connect()

    try {
      await client.query("BEGIN")

      const eventResult = await client.query<{ id: string }>(
        `SELECT id FROM events WHERE id = $1 FOR UPDATE`,
        [id]
      )
      if (!eventResult.rows[0]) {
        await client.query("ROLLBACK")
        return null
      }

      if (fieldsToWrite.total_seats !== undefined) {
        const soldResult = await client.query<{ sold: string | null }>(
          `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
           FROM bookings
           WHERE event_id = $1 AND status = 'confirmed'`,
          [id]
        )
        const sold = Number(soldResult.rows[0]?.sold ?? 0)
        const availableSeats = fieldsToWrite.total_seats - sold
        if (availableSeats < 0) {
          throw new EventRuleError("TOTAL_SEATS_BELOW_SOLD")
        }
        fieldsToWrite.available_seats = availableSeats
      }

      const updates = (
        Object.entries(fieldsToWrite) as [keyof EventUpdateFields, unknown][]
      ).filter(([key]) => EVENT_UPDATABLE_COLUMNS.has(key))
      if (updates.length === 0) {
        await client.query("ROLLBACK")
        return null
      }

      const setClauses = updates.map(([key], i) => `${key} = $${i + 1}`)
      const values = updates.map(([, value]) => value)
      const result = await client.query<EventRow>(
        `UPDATE events
         SET ${setClauses.join(", ")},
             updated_at = NOW()
         WHERE id = $${updates.length + 1} RETURNING *`,
        [...values, id]
      )

      await client.query("COMMIT")
      return result.rows[0] ?? null
    } catch (error) {
      await client.query("ROLLBACK").catch(() => undefined)
      throw error
    } finally {
      client.release()
    }
  },

  async deleteEvent(
    id: string
  ): Promise<"deleted" | "not_found" | "confirmed_bookings"> {
    const client: PoolClient = await pool.connect()
    try {
      await client.query("BEGIN")

      const eventResult = await client.query<{ id: string }>(
        `SELECT id FROM events WHERE id = $1 FOR UPDATE`,
        [id]
      )
      if (!eventResult.rows[0]) {
        await client.query("ROLLBACK")
        return "not_found"
      }

      const bookingResult = await client.query<{ has_confirmed: boolean }>(
        `SELECT EXISTS (
           SELECT 1 FROM bookings WHERE event_id = $1 AND status = 'confirmed'
         ) AS has_confirmed`,
        [id]
      )
      if (bookingResult.rows[0]?.has_confirmed) {
        await client.query("ROLLBACK")
        return "confirmed_bookings"
      }

      await client.query(`DELETE FROM events WHERE id = $1`, [id])
      await client.query("COMMIT")
      return "deleted"
    } catch (error) {
      await client.query("ROLLBACK").catch(() => undefined)
      throw error
    } finally {
      client.release()
    }
  },

}