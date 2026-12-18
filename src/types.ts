export interface CalculationResult {
  input: string;
  output: string | number;
}

/** value = coefficient × 10^(-scale) */
export interface Decimal {
  coefficient: bigint;
  scale: number;
}

export type Operation = (a: Decimal, b: Decimal) => Decimal | null;
