import * as fc from "fast-check";
import { describe, expect, it } from "vitest";
import { adder, divider, multiplier, subtractor } from "../src/index.js";

const PLAIN_NUMBER = /^-?(0|[1-9]\d*)(\.\d*[1-9])?$/;
const RUNS = { numRuns: 5_000 };

const digits = (max: number) => fc.stringMatching(new RegExp(`^\\d{0,${max}}$`));

const decimalString = fc
  .record({
    sign: fc.constantFrom("", "-", "+"),
    integer: digits(40),
    fraction: fc.option(digits(40)),
    exponent: fc.option(fc.integer({ min: -60, max: 60 })),
    upperE: fc.boolean(),
  })
  .filter(({ integer, fraction }) => integer !== "" || (fraction ?? "") !== "")
  .map(({ sign, integer, fraction, exponent, upperE }) => {
    const mantissa = fraction === null ? integer : `${integer}.${fraction}`;
    return sign + mantissa + (exponent === null ? "" : `${upperE ? "E" : "e"}${exponent}`);
  });

const integerString = fc.bigInt({ min: -(10n ** 60n), max: 10n ** 60n }).map(String);

const value = (result: { input: string; output: string | number }): string => {
  expect(result.input).toBe("valid");
  return String(result.output);
};
const normalize = (a: string) => value(adder(a, "0"));
const expectPlain = (output: string) => {
  expect(output === "0" || PLAIN_NUMBER.test(output)).toBe(true);
  expect(normalize(output)).toBe(output);
};
const bigintOutput = (n: bigint) => (n === 0n ? "0" : n.toString());

describe("properties over random decimals", () => {
  it("every result is valid and in plain notation", () => {
    fc.assert(
      fc.property(decimalString, decimalString, (a, b) => {
        expectPlain(value(adder(a, b)));
        expectPlain(value(subtractor(a, b)));
        expectPlain(value(multiplier(a, b)));
        if (normalize(b) !== "0") expectPlain(value(divider(a, b)));
      }),
      RUNS,
    );
  });

  it("addition and multiplication are commutative", () => {
    fc.assert(
      fc.property(decimalString, decimalString, (a, b) => {
        expect(adder(a, b)).toEqual(adder(b, a));
        expect(multiplier(a, b)).toEqual(multiplier(b, a));
      }),
      RUNS,
    );
  });

  it("subtraction undoes addition", () => {
    fc.assert(
      fc.property(decimalString, decimalString, (a, b) => {
        expect(value(subtractor(value(adder(a, b)), b))).toBe(normalize(a));
      }),
      RUNS,
    );
  });

  it("multiplication distributes over addition", () => {
    fc.assert(
      fc.property(decimalString, decimalString, decimalString, (a, b, c) => {
        const left = value(multiplier(a, value(adder(b, c))));
        const right = value(adder(value(multiplier(a, b)), value(multiplier(a, c))));
        expect(left).toBe(right);
      }),
      RUNS,
    );
  });

  it("division undoes multiplication when precision covers every digit", () => {
    fc.assert(
      fc.property(decimalString, decimalString, (a, b) => {
        fc.pre(normalize(b) !== "0");
        expect(value(divider(value(multiplier(a, b)), b, 200))).toBe(normalize(a));
      }),
      RUNS,
    );
  });

  it("agrees with floating point to 12 significant digits", () => {
    fc.assert(
      fc.property(decimalString, decimalString, (a, b) => {
        const x = Number(a);
        const y = Number(b);
        const close = (actual: string, expected: number) => {
          const tolerance = 1e-12 * Math.max(Math.abs(expected), Number.MIN_VALUE);
          expect(Math.abs(Number(actual) - expected)).toBeLessThanOrEqual(tolerance * 4);
        };
        fc.pre(Number.isFinite(x * y) && Number.isFinite(x / y) && x * y !== 0);
        close(value(multiplier(a, b)), x * y);
        if (y !== 0) close(value(divider(a, b, 400)), x / y);
      }),
      RUNS,
    );
  });
});

describe("properties over random integers, checked against BigInt", () => {
  it("matches BigInt for +, -, ×", () => {
    fc.assert(
      fc.property(integerString, integerString, (a, b) => {
        const x = BigInt(a);
        const y = BigInt(b);
        expect(value(adder(a, b))).toBe(bigintOutput(x + y));
        expect(value(subtractor(a, b))).toBe(bigintOutput(x - y));
        expect(value(multiplier(a, b))).toBe(bigintOutput(x * y));
      }),
      RUNS,
    );
  });

  it("rounds division half away from zero", () => {
    fc.assert(
      fc.property(integerString, integerString, (a, b) => {
        const x = BigInt(a);
        const y = BigInt(b);
        fc.pre(y !== 0n);
        const magnitude = ((x < 0n ? -x : x) * 2n + (y < 0n ? -y : y)) / ((y < 0n ? -y : y) * 2n);
        const expected = (x < 0n) !== (y < 0n) ? -magnitude : magnitude;
        expect(value(divider(a, b, 0))).toBe(bigintOutput(expected));
      }),
      RUNS,
    );
  });
});
