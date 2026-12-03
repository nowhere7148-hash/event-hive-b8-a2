import type {CreateEventInput, UpdateEventInput} from "./event.schema.js";
import {eventRepository, type EventRow, type EventUpdateFields, type EventWithOrganizerRow} from "./event.repository.js";
import {AppError} from "../../utils/app.error.js";
import {EventRuleError} from "./event.errors.js";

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

const formatEventWithOrganizer = (event: EventWithOrganizerRow) => {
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
  organizer: {
   id: event.organizer_id,
   name: event.organizer_name,
   email: event.organizer_email,
  },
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
 },
 async getEventById(id: string) {
  const event = await eventRepository.getEventWithOrganizerById(id);
  if (!event) {
   throw new AppError(404, "Event not found");
  }
  return formatEventWithOrganizer(event)
 },
 async updateEvent(id: string, data: UpdateEventInput, userId: string) {
  const event = await eventRepository.getEventById(id);
  if (!event) {
   throw new AppError(404, "Event not found");
  }
  if (event.organizer_id !== userId) {
   throw new AppError(403, "Not the owner");
  }
  const updates: EventUpdateFields = {...data};
  if (updates.total_seats !== undefined) {
   const new_total_seats = updates.total_seats;
   const sold = await eventRepository.getConfirmedTicketsSold(id);
   const available_seats = new_total_seats - sold;
   if (available_seats < 0) {
    throw new AppError(
      400,
      "Total seats cannot be lower than tickets already sold"
    );
   }
  }
  try {
   const updatedEvent = await eventRepository.updateEvent(id, updates);
   if (!updatedEvent) {
    throw new AppError(404, "Event not found");
   }
   return formatEvent(updatedEvent);
  } catch (error) {
   if (error instanceof EventRuleError && error.code === "SEATS_EXCEEDED") {
    throw new AppError(
      400,
      "Total seats cannot be lower than tickets already sold"
    );
   }
   throw error;
  }
 },
 async deleteEvent(id: string, userId: string) {
  const event = await eventRepository.getEventById(id);
  if (!event) {
   throw new AppError(404, "Event not found");
  }
  if (event.organizer_id !== userId) {
   throw new AppError(403, "Not the owner");
  }
  const hasConfirmed = await eventRepository.hasConfirmedBookings(id);
  if (hasConfirmed) {
   throw new AppError(
     400,
     "Event has confirmed bookings and cannot be deleted"
   );
  }
  await eventRepository.deleteEvent(id);
  return null;
 }
}