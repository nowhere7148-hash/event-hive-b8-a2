import {app} from "./app";
import {env} from "./config/env";
import {initDatabase} from "./config/init.db";

const startServer = async (): Promise<void> => {
 try {
   await initDatabase()
   console.log('database connected')
   app.listen(env.port, (error) => {
     if (error) {
       console.error("Failed to start server", error)
       process.exit(1)
     }
     console.log(`server connected ${env.port}`)
   })
 } catch (err) {
   console.error(err)
   
 }
}
startServer()