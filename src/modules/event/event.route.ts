import {Router} from "express";
import {eventController} from "./event.controller";
import {authenticate, authorize} from "../../middleware/auth.middleware";

export const eventRoutes: Router = Router()

eventRoutes.post('/', authenticate, authorize("organizer"), eventController.createEvent)
eventRoutes.get('/', eventController.getAllEvents)
eventRoutes.get('/:id', eventController.getEventById)
eventRoutes.patch('/:id', authenticate, authorize("organizer"), eventController.updateEvent)
eventRoutes.delete('/:id', authenticate, authorize("organizer"), eventController.deleteEvent)