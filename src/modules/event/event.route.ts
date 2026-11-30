import {Router} from "express";
import {eventController} from "./event.controller";
import {authenticate, authorize} from "../../middleware/auth.middleware";

export const eventRoutes: Router = Router()

eventRoutes.post('/', authenticate, authorize("organizer"), eventController.createEvent)
eventRoutes.get('/', eventController.getAllEvents)
eventRoutes.get('/:id', eventController.getEventById)