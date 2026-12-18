import type { Decimal, Operation } from "../types.js";

const pow10 = (exponent: number): bigint => 10n ** BigInt(exponent);
const abs = (value: bigint): bigint => (value < 0n ? -value : value);

function align(a: Decimal, b: Decimal): [bigint, bigint, number] {
  if (a.scale > b.scale) return [a.coefficient, b.coefficient * pow10(a.scale - b.scale), a.scale];
  if (a.scale < b.scale) return [a.coefficient * pow10(b.scale - a.scale), b.coefficient, b.scale];
  return [a.coefficient, b.coefficient, a.scale];
}

export const add: Operation = (a, b) => {
  const [x, y, scale] = align(a, b);
  return { coefficient: x + y, scale };
};

export const subtract: Operation = (a, b) => {
  const [x, y, scale] = align(a, b);
  return { coefficient: x - y, scale };
};

export const multiply: Operation = (a, b) => ({
  coefficient: a.coefficient * b.coefficient,
  scale: a.scale + b.scale,
});

/** Rounds half away from zero to `precision` decimal places; returns null on division by zero. */
export const divide =
  (precision: number): Operation =>
  (a, b) => {
    if (b.coefficient === 0n) return null;

    let numerator = a.coefficient;
    let denominator = b.coefficient;
    const shift = precision + b.scale - a.scale;
    if (shift >= 0) numerator *= pow10(shift);
    else denominator *= pow10(-shift);

    let quotient = numerator / denominator;
    const remainder = numerator % denominator;
    if (remainder !== 0n && 2n * abs(remainder) >= abs(denominator)) {
      quotient += numerator < 0n === denominator < 0n ? 1n : -1n;
    }
    return { coefficient: quotient, scale: precision };
  };
