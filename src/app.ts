import express, {type Application} from 'express'
import {errorMiddleware} from "./middleware/error.middleware";

export const app: Application = express()

app.get('/', (_req, res) => {
  res.send('this is root route')
})

app.use(errorMiddleware)