import type { Request, Response } from "express"
import {authService} from "./auth.service";
import {sendSuccess} from "../../utils/response";

export const authController = {
  async signup (req: Request, res: Response): Promise<void> {
   const user = await authService.signup(req.body)
    sendSuccess(res, 201, "User registered successfully", user)
  }
}