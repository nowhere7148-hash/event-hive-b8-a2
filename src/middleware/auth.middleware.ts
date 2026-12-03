import type { NextFunction, Request, Response } from "express";
import {AppError} from "../utils/app.error.js";
import jwt from "jsonwebtoken";
import {env} from "../config/env.js";
import type {AuthUser, UserRole} from "../types/auth.js";

export const authenticate = (req: Request, _res: Response, next: NextFunction): void => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7)
      : authHeader;

    if (!token) {
      next(new AppError(401, "Unauthorized"));
      return;
    }

    req.user = jwt.verify(token, env.jwtSecret) as AuthUser;
    next();
  } catch {
    next(new AppError(401, "Unauthorized"));
  }
}

export const authorize = (...roles: UserRole[]) => {
  const allowed = new Set<UserRole>(roles)
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, "Unauthorized"))
      return
    }

    if (!allowed.has(req.user.role)) {
      next(new AppError(403, "Forbidden"))
      return;
    }
    next()
  }
}

export const currentUser = (req: Request): AuthUser => {
  if (!req.user) {
    throw new AppError(401, "Unauthorized");
  }
  return req.user;
}