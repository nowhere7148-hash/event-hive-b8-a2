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

  async getAllEvents(): Promise<EventRow[]> {
    const result = await pool.query<EventRow>(`
    SELECT * FROM events
    `)
    const getEventData = result.rows
    if (!getEventData) {
      throw new Error('Failed to get all events')
    }
    return getEventData
  }
}