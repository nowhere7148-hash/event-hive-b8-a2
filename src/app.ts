import express, {type Application} from 'express'
import {errorMiddleware} from "./middleware/error.middleware";
import {authRoutes} from "./modules/auth/auth.route";
import {eventRoutes} from "./modules/event/event.route";

export const app: Application = express()
app.use(express.json())

app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/events', eventRoutes)

app.get('/', (_req, res) => {
  res.send('this is root route')
})

app.use(errorMiddleware)