import express, {type Application} from 'express'

export const app: Application = express()

app.get('/', (_req, res) => {
  res.send('this is root route')
})