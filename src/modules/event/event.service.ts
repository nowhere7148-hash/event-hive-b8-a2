import type {CreateEventInput} from "./event.schema";
import {eventRepository, type EventRow} from "./event.repository";

const formatEvent = (event: EventRow) => {
 return {
  id: event.id,
  title: event.title,
  description: event.description,
  category: event.category,
  date: event.date,
  location: event.location,
  total_seats: event.total_seats,
  available_seats: event.available_seats,
  price: Number(event.price).toFixed(2),
  organizer_id: event.organizer_id,
  created_at: event.created_at,
  updated_at: event.updated_at,
 }
}

export const eventService = {
 async createEvent(data: CreateEventInput, userId: string) {
  const event = await eventRepository.createEvent({
   ...data,
   organizer_id: userId
  })
  return formatEvent(event)
 },

 async getAllEvents(search?: string) {
  const events = await eventRepository.getAllEvents(search)
  return events.map(formatEvent)
 }
}