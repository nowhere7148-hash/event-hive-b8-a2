export type EventRuleCode = "NOT_FOUND" | "SEATS_EXCEEDED";

export class EventRuleError extends Error {
  readonly code: EventRuleCode;

  constructor(code: EventRuleCode) {
    super(code);
    this.code = code;
  }
}
