import type { Decimal } from "../types.js";

const ZERO_CHAR = 48;

export function format({ coefficient, scale }: Decimal): string | number {
  if (coefficient === 0n) return 0;

  const negative = coefficient < 0n;
  let digits = (negative ? -coefficient : coefficient).toString();
  let text: string;

  if (scale <= 0) {
    text = digits + "0".repeat(-scale);
  } else {
    digits = digits.padStart(scale + 1, "0");
    const point = digits.length - scale;
    // A manual scan, not /0+$/, which backtracks quadratically on long runs of interior zeros.
    let end = digits.length;
    while (end > point && digits.charCodeAt(end - 1) === ZERO_CHAR) end--;
    text = end > point ? `${digits.slice(0, point)}.${digits.slice(point, end)}` : digits.slice(0, point);
  }

  return negative ? `-${text}` : text;
}
