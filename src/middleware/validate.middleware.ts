import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import {AppError, type ValidationIssue} from "../utils/app.error.js";

const SOURCES = ["body", "query", "params"] as const

type ValidationSource = (typeof SOURCES)[number]

type ValidationSchemas = Partial<Record<ValidationSource, ZodType>>

const replaceRequestSource = (
  req: Request,
  source: ValidationSource,
  value: unknown
): void => {
  Object.defineProperty(req, source, {
    value,
    writable: true,
    enumerable: true,
    configurable: true,
  });
};

export const validate =
  (schemas: ValidationSchemas) =>
    (req: Request, _res: Response, next: NextFunction): void => {
      const errors: ValidationIssue[] = []

      for (const source of SOURCES) {
        const schema = schemas[source]
        if (!schema) continue

        const result = schema.safeParse(req[source] ?? {})

        if (result.success) {
          replaceRequestSource(req, source, result.data)
          continue
        }

        for (const issue of result.error.issues) {
          errors.push({
            field: issue.path.join(".") || source,
            message: issue.message,
          });
        }
      }

      if (errors.length > 0) {
        next(new AppError(400, "Validation Error", errors))
        return
      }
      next()
    }