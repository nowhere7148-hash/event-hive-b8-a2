export type BookingRuleCode =
  | "EVENT_NOT_FOUND"
  | "OWN_EVENT"
  | "EVENT_PASSED"
  | "INSUFFICIENT_SEATS"
  | "NOT_FOUND"
  | "ALREADY_CANCELLED"

export class BookingRuleError extends Error {
  readonly code: BookingRuleCode

  constructor(code: BookingRuleCode) {
    super(code)
    this.code = code
  }
}