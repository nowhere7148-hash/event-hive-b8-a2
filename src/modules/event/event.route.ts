import {Router} from "express";
import {eventController} from "./event.controller";

export const eventRoutes: Router = Router()

eventRoutes.post('/', eventController.createEvent)