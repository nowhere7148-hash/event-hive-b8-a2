import {Router} from "express";
import {authController} from "./auth.controller.js";
import {validate} from "../../middleware/validate.middleware.js";
import {loginSchema, signupSchema} from "./auth.schema.js";

export const authRoutes: Router = Router()

authRoutes.post('/signup', validate({ body: signupSchema }), authController.signup)
authRoutes.post('/login', validate({ body: loginSchema }), authController.login)