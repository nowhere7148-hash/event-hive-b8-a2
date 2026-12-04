import type {LoginInput, SignupInput} from "./auth.schema.js";
import {authRepository} from "./auth.repository.js";
import {AppError} from "../../utils/app.error.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {env} from "../../config/env.js";

export const authService = {
  async signup(data: SignupInput) {
    const existingUser = await authRepository.findByEmail(data.email)
    if (existingUser) {
      throw new AppError(409, 'Email already registered')
    }
    const hashedPassword = await bcrypt.hash(data.password, 12)
    const user = await authRepository.createUser(data.name, data.email, hashedPassword, data.role)
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      created_at: user.created_at,
      updated_at: user.updated_at,
    }
  },

  async login(data: LoginInput) {
    const user = await authRepository.findByEmail(data.email)
    if (!user) {
      throw new AppError(401, "Invalid email or password")
    }
    const isMatch = await bcrypt.compare(data.password, user.password)
    if (!isMatch) {
      throw new AppError(401, "Invalid email or password")
    }
    const token = jwt.sign({ id: user.id, role: user.role }, env.jwtSecret, {
      expiresIn: env.jwtExpiresIn as number,
    })

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    }
  }
}