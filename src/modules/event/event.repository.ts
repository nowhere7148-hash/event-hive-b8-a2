import {pool} from "../../config/db";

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

export const eventRepository = {
  async createEvent(data: CreateEventData): Promise<EventRow> {
    const result = await pool.query<EventRow>(`INSERT INTO events
        (title, description, category, date, location, total_seats, available_seats, price, organizer_id, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8, NOW(), NOW())
       RETURNING *`,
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
        `SELECT * FROM events
         WHERE title ILIKE $1 OR description ILIKE $1
         ORDER BY created_at DESC`,
        [searchValue]
      );
      return result.rows
    }

    const result = await pool.query<EventRow>(
      "SELECT * FROM events ORDER BY created_at DESC"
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
  }
}