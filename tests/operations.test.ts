import { describe, expect, it } from "vitest";
import { adder, divider, multiplier, subtractor } from "../src/index.js";

const out = (result: { output: string | number }) => result.output;
const invalidInput = { input: "invalid input", output: 0 };

describe("adder", () => {
  it.each([
    ["0.1", "0.2", "0.3"],
    ["1", "-1", 0],
    ["-0.5", "-0.25", "-0.75"],
    ["1e21", "1", "1000000000000000000001"],
    ["1e-30", "1", "1.000000000000000000000000000001"],
    ["99999999999999999999", "1", "100000000000000000000"],
    ["1.5e2", "2.5e-2", "150.025"],
    ["+7", "003.500", "10.5"],
  ])("%s + %s = %s", (a, b, expected) => {
    expect(out(adder(a, b))).toBe(expected);
  });
});

describe("subtractor", () => {
  it.each([
    ["0.3", "0.1", "0.2"],
    ["1", "1", 0],
    ["1", "2", "-1"],
    ["-1", "-1", 0],
    ["100000000000000000000", "1", "99999999999999999999"],
    ["1e-5", "1e-6", "0.000009"],
    ["0", "1e3", "-1000"],
  ])("%s - %s = %s", (a, b, expected) => {
    expect(out(subtractor(a, b))).toBe(expected);
  });
});

describe("divider", () => {
  it.each([
    ["1", "3", undefined, "0.33333333333333333333"],
    ["2", "3", undefined, "0.66666666666666666667"],
    ["2", "3", 2, "0.67"],
    ["-2", "3", 2, "-0.67"],
    ["2", "-3", 2, "-0.67"],
    ["-2", "-3", 2, "0.67"],
    ["10", "4", undefined, "2.5"],
    ["1", "8", 2, "0.13"],
    ["-1", "8", 2, "-0.13"],
    ["1", "3", 0, 0],
    ["5", "3", 0, "2"],
    ["1.5e-2", "3", undefined, "0.005"],
    ["1e30", "1e-5", undefined, "1" + "0".repeat(35)],
    ["0", "7", undefined, 0],
    ["1", "1e-25", undefined, "1" + "0".repeat(25)],
    ["1e-25", "1", undefined, 0],
    ["1e-25", "1", 25, "0.0000000000000000000000001"],
  ])("%s / %s (precision %s) = %s", (a, b, precision, expected) => {
    expect(out(divider(a, b, precision))).toBe(expected);
  });

  it("rejects division by zero", () => {
    expect(divider("5", "0")).toEqual(invalidInput);
    expect(divider("5", "-0.000")).toEqual(invalidInput);
    expect(divider("0", "0e10")).toEqual(invalidInput);
  });

  it.each([-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, 1_000_001])("rejects precision %s", (precision) => {
    expect(divider("1", "3", precision)).toEqual(invalidInput);
  });
});

describe("input parsing", () => {
  it.each(["", " ", ".", "-", "+", "e5", "1e", "1e+", "--1", "+-1", "1.2.3", "0x10", "0b1", "1_000", "Infinity", "NaN", "1,5", "١٢"])(
    "rejects %j",
    (value) => {
      for (const operation of [adder, subtractor, multiplier, divider]) {
        expect(operation(value, "1")).toEqual(invalidInput);
        expect(operation("1", value)).toEqual(invalidInput);
      }
    },
  );

  it.each([
    ["  42  ", "42"],
    ["+42", "42"],
    ["0042.4200", "42.42"],
    [".5", "0.5"],
    ["5.", "5"],
    ["4.2E1", "42"],
    ["42e-0", "42"],
    ["4200e-2", "42"],
    ["-0.0", 0],
  ])("accepts %j", (value, expected) => {
    expect(out(multiplier(value, "1"))).toBe(expected);
  });

  it("rejects exponents beyond the size limit instead of exhausting memory", () => {
    expect(multiplier("1e1000000000", "2")).toEqual(invalidInput);
    expect(multiplier("1e-1000001", "2")).toEqual(invalidInput);
    expect(multiplier("1e99999999999999999999", "2")).toEqual(invalidInput);
  });

  it("accepts exponents up to the size limit", () => {
    const result = out(multiplier("1e1000000", "1"));
    expect(typeof result === "string" && result.length).toBe(1_000_001);
    expect(multiplier("1.5e-1000000", "1").input).toBe("valid");
  });

  it("accepts zero with any exponent", () => {
    expect(multiplier("0e999999999", "5")).toEqual({ input: "valid", output: 0 });
    expect(adder("-0.000e-99999999999999999999", "2")).toEqual({ input: "valid", output: "2" });
  });

  it("accepts its own outputs as inputs, even beyond the exponent limit", () => {
    const tiny = out(multiplier("1e-600000", "1e-600000"));
    expect(typeof tiny === "string" && tiny.length).toBe(1_200_002);
    expect(out(multiplier(tiny, "1e600000"))).toBe("0." + "0".repeat(599_999) + "1");

    const huge = out(multiplier("1e600000", "1e600000"));
    expect(out(divider(huge, "1e600000"))).toBe("1" + "0".repeat(600_000));
  });
});

describe("output format", () => {
  it("never uses e-notation", () => {
    expect(out(multiplier("1.5e-30", "2"))).toBe("0.000000000000000000000000000003");
    expect(out(multiplier("1e30", "1e30"))).toBe("1" + "0".repeat(60));
    expect(out(divider("1", "1e-50"))).toBe("1" + "0".repeat(50));
  });

  it("returns the number 0 for every zero result", () => {
    expect(out(adder("0.5", "-0.5"))).toBe(0);
    expect(out(subtractor("-0", "0"))).toBe(0);
    expect(out(multiplier("0.000", "-5"))).toBe(0);
    expect(out(divider("0", "-5"))).toBe(0);
  });
});
