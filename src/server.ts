import {app} from "./app.js";
import {env} from "./config/env.js";
import {initDatabase} from "./config/init.db.js";
import {pool} from "./config/db.js";
import {startKeepAlive, stopKeepAlive} from "./config/keep-alive.js";

const startServer = async (): Promise<void> => {
  try {
    await initDatabase()
    console.log('database connected')

    const server = app.listen(env.port, '0.0.0.0', () => {
      console.log(`server connected ${env.port}`)
      startKeepAlive()
    })

    server.on('error', (error) => {
      console.error('Failed to start server', error)
      process.exit(1)
    })

    const shutdown = (): void => {
      console.log('shutting down...')
      stopKeepAlive()
      server.close(() => {
        void pool.end().then(() => process.exit(0))
      })
    }

    process.on('SIGTERM', shutdown)
    process.on('SIGINT', shutdown)
  } catch (err) {
    console.error('Failed to initialize database', err)
    process.exit(1)
  }
}

void startServer()
