import {Router} from "express";
import {authenticate} from "../../middleware/auth.middleware";
import {bookingController} from "./booking.controller";
import {validate} from "../../middleware/validate.middleware";
import {bookingIdParamSchema, createBookingSchema} from "./booking.schema";

export const bookingRoutes: Router = Router()

bookingRoutes.post('/', authenticate, validate({ body: createBookingSchema }), bookingController.createBooking)
bookingRoutes.get('/', authenticate, bookingController.getUserBookings)
bookingRoutes.patch('/:id/cancel', authenticate, validate({ params: bookingIdParamSchema }), bookingController.cancelBooking)