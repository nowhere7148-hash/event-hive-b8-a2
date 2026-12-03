import {sendSuccess} from "../../utils/response.js";
import type { Request, Response } from "express";
import {eventService} from "./event.service.js";
import {currentUser} from "../../middleware/auth.middleware.js";
import type {EventListQuery} from "./event.schema.js";

export const eventController = {
  async createEvent(req: Request, res: Response): Promise<void> {
    const event = await eventService.createEvent(req.body, currentUser(req).id)
    sendSuccess(res, 201, "Event created successfully", event)
  },

  async getAllEvents(
    req: Request<{}, {}, {}, EventListQuery>,
    res: Response
  ): Promise<void> {
    const events = await eventService.getAllEvents(req.query.search)
    sendSuccess(res, 200, "Events retrieved successfully", events)
  },

  async getEventById(req: Request<{ id: string }>, res: Response): Promise<void> {
    const event = await eventService.getEventById(req.params.id)
    sendSuccess(res, 200, "Event retrieved successfully", event)
  },

  async updateEvent(req: Request<{ id: string }>, res: Response): Promise<void> {
    const event = await eventService.updateEvent(req.params.id, req.body, currentUser(req).id)
    sendSuccess(res, 200, "Event updated successfully", event)
  },

  async deleteEvent(req: Request<{ id: string }>, res: Response): Promise<void> {
    await eventService.deleteEvent(req.params.id, currentUser(req).id);
    sendSuccess(res, 200, "Event deleted successfully");
  }
}