import { INVALID_INPUT, INVALID_TYPE, VALID } from "./constants.js";
import { format } from "./core/format.js";
import { parse } from "./core/parse.js";
import type { CalculationResult, Operation } from "./types.js";

export function calculate(val1: unknown, val2: unknown, operation: Operation): CalculationResult {
  if (typeof val1 !== "string" || typeof val2 !== "string") {
    return { input: INVALID_TYPE, output: 0 };
  }
  const a = parse(val1);
  const b = parse(val2);
  if (!a || !b) return { input: INVALID_INPUT, output: 0 };

  const result = operation(a, b);
  return result ? { input: VALID, output: format(result) } : { input: INVALID_INPUT, output: 0 };
}
