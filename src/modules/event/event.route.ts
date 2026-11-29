import {Router} from "express";
import {eventController} from "./event.controller";
import {authenticate} from "../../middleware/auth.middleware";

export const eventRoutes: Router = Router()

eventRoutes.post('/', authenticate, eventController.createEvent)
eventRoutes.get('/', eventController.getAllEvents)