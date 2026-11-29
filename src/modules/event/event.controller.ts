import {sendSuccess} from "../../utils/response";
import type { Request, Response } from "express";
import {eventService} from "./event.service";
import {currentUser} from "../../middleware/auth.middleware";

export const eventController = {
  async createEvent(req: Request, res: Response): Promise<void> {
    const event = await eventService.createEvent(req.body, currentUser(req).id)
    sendSuccess(res, 201, "Event created successfully", event);
  }
}