import {Router} from "express";
import {eventController} from "./event.controller";
import {authenticate, authorize} from "../../middleware/auth.middleware";
import {validate} from "../../middleware/validate.middleware";
import {createEventSchema, eventIdParamSchema, eventListQuerySchema, updateEventSchema} from "./event.schema";

export const eventRoutes: Router = Router()

eventRoutes.post('/', authenticate, authorize("organizer"), validate({ body: createEventSchema }), eventController.createEvent)
eventRoutes.get('/', validate({ query: eventListQuerySchema }), eventController.getAllEvents)
eventRoutes.get('/:id', validate({ params: eventIdParamSchema }), eventController.getEventById)
eventRoutes.patch('/:id', authenticate, authorize("organizer"), validate({ params: eventIdParamSchema, body: updateEventSchema }), eventController.updateEvent)
eventRoutes.delete('/:id', authenticate, authorize("organizer"), validate({ params: eventIdParamSchema }), eventController.deleteEvent)