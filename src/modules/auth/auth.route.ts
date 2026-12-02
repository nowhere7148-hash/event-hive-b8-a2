import {Router} from "express";
import {authController} from "./auth.controller";
import {validate} from "../../middleware/validate.middleware";
import {loginSchema, signupSchema} from "./auth.schema";

export const authRoutes: Router = Router()

authRoutes.post('/signup', validate({ body: signupSchema }), authController.signup)
authRoutes.post('/login', validate({ body: loginSchema }), authController.login)