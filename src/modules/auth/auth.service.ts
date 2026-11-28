import type {SignupInput} from "./auth.schema";
import {authRepository} from "./auth.repository";
import {AppError} from "../../utils/app.error";
import bcrypt from "bcryptjs";

export const authService = {
  async signup(data: SignupInput) {
    const existingUser = await authRepository.findByEmail(data.email)
    if (existingUser) {
      throw new AppError(409, 'Email already registered')
    }
    const hashedPassword = await bcrypt.hash(data.password, 10)
    const user = await authRepository.createUser(data.name, data.email, hashedPassword, data.role)
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      created_at: user.created_at,
      updated_at: user.updated_at,
    }
  }
}