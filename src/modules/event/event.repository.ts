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
    );
    return result.rows[0] ?? null
  },
  async getEventById(id: string): Promise<EventRow | null> {
    const result = await pool.query<EventRow>(
      `SELECT * FROM events WHERE id = $1`,
      [id]
    );
    return result.rows[0] ?? null;
  },
  async updateEvent(
    id: string,
    fields: EventUpdateFields
  ): Promise<EventRow | null> {
    const fieldsToWrite: EventUpdateFields = { ...fields };

    if (fieldsToWrite.total_seats !== undefined) {
      const soldResult = await pool.query<{ sold: string }>(
        `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
             FROM bookings
            WHERE event_id = $1 AND status = 'confirmed'`,
        [id]
      );
      const available_seats =
        fieldsToWrite.total_seats - Number(soldResult.rows[0]?.sold);

      if (available_seats < 0) {
        throw new EventRuleError("SEATS_EXCEEDED");
      }

      fieldsToWrite.available_seats = available_seats;
    }

    const updates = (
      Object.entries(fieldsToWrite) as [keyof EventUpdateFields, unknown][]
    ).filter(([key]) => EVENT_UPDATABLE_COLUMNS.has(key))
    if (updates.length === 0) return null
    const setClauses = updates.map(([key], i) => `${key} = $${i + 1}`)
    const values = updates.map(([, value]) => value)
    const result = await pool.query<EventRow>(
      `UPDATE events
       SET ${setClauses.join(", ")},
           updated_at = NOW()
       WHERE id = $${updates.length + 1} RETURNING *`,
      [...values, id]
    )
    return result.rows[0] ?? null
  },

  async deleteEvent(id: string): Promise<void> {
    await pool.query(`DELETE FROM events WHERE id = $1`, [id]);
  },

  async getConfirmedTicketsSold(eventId: string): Promise<number> {
    const result = await pool.query<{ sold: string | null }>(
      `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
       FROM bookings
       WHERE event_id = $1 AND status = 'confirmed'`,
      [eventId]
    );
    return Number(result.rows[0]?.sold ?? 0);
  },

  async hasConfirmedBookings(eventId: string): Promise<boolean> {
    const result = await pool.query<{ count: string }>(
      `SELECT COUNT(*) AS count FROM bookings WHERE event_id = $1 AND status = 'confirmed'`,
      [eventId]
    );
    return Number(result.rows[0]?.count ?? 0) > 0;
  }

}