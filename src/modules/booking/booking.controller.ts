import {currentUser} from "../../middleware/auth.middleware";
import {sendSuccess} from "../../utils/response";
import type { Request, Response } from "express";
import {bookingService} from "./booking.service";

export const bookingController = {
  async createBooking(req: Request, res: Response): Promise<void> {
    const booking = await bookingService.createBooking(req.body, currentUser(req).id
    )
    sendSuccess(res, 201, "Tickets booked successfully", booking)
  }
}