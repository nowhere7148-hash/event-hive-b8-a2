import express, {type Express} from 'express'
import {errorMiddleware} from "./middleware/error.middleware.js";
import {authRoutes} from "./modules/auth/auth.route.js";
import {eventRoutes} from "./modules/event/event.route.js";
import {bookingRoutes} from "./modules/booking/booking.route.js";

export const app: Express = express()

app.use(express.json())

app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/events', eventRoutes)
app.use('/api/v1/bookings', bookingRoutes)

app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'its root route'
  })
})

app.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'OK'
  })
})

app.use(errorMiddleware)