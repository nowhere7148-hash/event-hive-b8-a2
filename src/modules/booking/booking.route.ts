import {Router} from "express";
import {authenticate} from "../../middleware/auth.middleware";
import {bookingController} from "./booking.controller";

export const bookingRoutes: Router = Router()

bookingRoutes.post('/', authenticate, bookingController.createBooking)
bookingRoutes.get('/', authenticate, bookingController.getUserBookings)
bookingRoutes.patch('/:id/cancel', authenticate, bookingController.cancelBooking)