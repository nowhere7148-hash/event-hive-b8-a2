import {Router} from "express";
import {authenticate} from "../../middleware/auth.middleware";
import {bookingController} from "./booking.controller";

export const bookingRoutes: Router = Router()

bookingRoutes.post('/', authenticate, bookingController.createBooking)
bookingRoutes.get('/', authenticate, bookingController.createBooking)