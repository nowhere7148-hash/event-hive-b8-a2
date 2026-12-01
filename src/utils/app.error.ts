
export interface ValidationIssue{
  field: string,
  message: string
}

export class AppError extends Error{
  constructor(readonly statusCode: number, message: string, readonly errors?: ValidationIssue[]) {
    super(message)
  }
}