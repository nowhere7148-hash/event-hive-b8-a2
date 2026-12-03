import {Router} from "express";
import {authenticate} from "../../middleware/auth.middleware.js";
import {bookingController} from "./booking.controller.js";
import {validate} from "../../middleware/validate.middleware.js";
import {bookingIdParamSchema, createBookingSchema} from "./booking.schema.js";

export const bookingRoutes: Router = Router()

bookingRoutes.post('/', authenticate, validate({ body: createBookingSchema }), bookingController.createBooking)
bookingRoutes.get('/', authenticate, bookingController.getUserBookings)
bookingRoutes.patch('/:id/cancel', authenticate, validate({ params: bookingIdParamSchema }), bookingController.cancelBooking)