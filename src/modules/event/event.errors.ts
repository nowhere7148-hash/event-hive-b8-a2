export type EventRuleCode = "TOTAL_SEATS_BELOW_SOLD"

export class EventRuleError extends Error {
  readonly code: EventRuleCode

  constructor(code: EventRuleCode) {
    super(code)
    this.code = code
  }
}
