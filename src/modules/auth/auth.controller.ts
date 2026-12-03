import type { Request, Response } from "express"
import {authService} from "./auth.service.js";
import {sendSuccess} from "../../utils/response.js";

export const authController = {
  async signup (req: Request, res: Response): Promise<void> {
   const user = await authService.signup(req.body)
    sendSuccess(res, 201, "User registered successfully", user)
  },
  async login(req: Request, res: Response): Promise<void> {
    const result = await authService.login(req.body);
    sendSuccess(res, 200, "Login successful", result);
  },
}