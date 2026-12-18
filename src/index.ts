import { calculate } from "./calculate.js";
import { DEFAULT_PRECISION, INVALID_INPUT, MAX_PRECISION } from "./constants.js";
import { add, divide, multiply, subtract } from "./core/arithmetic.js";
import type { CalculationResult } from "./types.js";

export type { CalculationResult };

export function multiplier(val1: any, val2: any): CalculationResult {
  return calculate(val1, val2, multiply);
}

export function adder(val1: any, val2: any): CalculationResult {
  return calculate(val1, val2, add);
}

export function subtractor(val1: any, val2: any): CalculationResult {
  return calculate(val1, val2, subtract);
}

export function divider(val1: any, val2: any, precision: number = DEFAULT_PRECISION): CalculationResult {
  if (!Number.isSafeInteger(precision) || precision < 0 || precision > MAX_PRECISION) {
    return { input: INVALID_INPUT, output: 0 };
  }
  return calculate(val1, val2, divide(precision));
}
