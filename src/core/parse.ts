import { MAX_EXPONENT } from "../constants.js";
import type { Decimal } from "../types.js";

const NUMBER_PATTERN = /^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/;
const NON_ZERO_DIGIT = /[1-9]/;
const ZERO: Decimal = { coefficient: 0n, scale: 0 };

export function parse(input: string): Decimal | null {
  const match = NUMBER_PATTERN.exec(input.trim());
  if (!match) return null;

  const [, sign, integer = "", fraction = "", exponentText = "0"] = match;
  if (!integer && !fraction) return null;

  const exponent = Number(exponentText);
  if (Math.abs(exponent) > MAX_EXPONENT) {
    return NON_ZERO_DIGIT.test(integer) || NON_ZERO_DIGIT.test(fraction) ? null : ZERO;
  }

  const magnitude = BigInt(integer + fraction);
  return { coefficient: sign === "-" ? -magnitude : magnitude, scale: fraction.length - exponent };
}
