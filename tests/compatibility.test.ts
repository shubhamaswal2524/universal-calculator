import { describe, expect, it } from "vitest";
import { multiplier } from "../src/index.js";

const valid = (output: string | number) => ({ input: "valid", output });
const invalidInput = { input: "invalid input", output: 0 };
const invalidType = { input: "invalid , expected numbers as string !", output: 0 };

describe("multiplier keeps the 0.0.10 results that were correct", () => {
  it.each([
    ["123", "456", valid("56088")],
    ["99999999999999999999", "99999999999999999999", valid("9999999999999999999800000000000000000001")],
    ["1.5", "2", valid("3")],
    ["1.5", "2.5", valid("3.75")],
    ["-3", "4", valid("-12")],
    ["-3", "-4", valid("12")],
    ["0.1", "0.2", valid("0.02")],
    ["1.2e3", "2", valid("2400")],
    ["1e-3", "5", valid("0.005")],
    ["2", "1e+5", valid("200000")],
    ["1.5e2", "2.5e3", valid("375000")],
    ["1.5e2", "1.5", valid("225")],
    ["0", "5", valid(0)],
    ["-0", "5", valid(0)],
    ["-5", "0", valid(0)],
    ["2.50", "2", valid("5")],
    ["1.234e2", "1", valid("123.4")],
    ["1.2345e2", "2.5", valid("308.625")],
    ["-1.5", "2", valid("-3")],
    ["1e-2", "1e-3", valid("0.00001")],
    ["100", "0.01", valid("1")],
    ["0.000001", "0.000001", valid("0.000000000001")],
    ["5.", "2", valid("10")],
    [".5", "2", valid("1")],
    ["1.5e-2", "3", valid("0.045")],
    ["abc", "5", invalidInput],
    ["1.2.3", "2", invalidInput],
  ])("%s × %s", (a, b, expected) => {
    expect(multiplier(a, b)).toEqual(expected);
  });

  it("rejects non-string inputs with the original message", () => {
    expect(multiplier(3, 4)).toEqual(invalidType);
    expect(multiplier("3", 4)).toEqual(invalidType);
    expect(multiplier(null, undefined)).toEqual(invalidType);
    expect(multiplier(3n, "4")).toEqual(invalidType);
  });

  it("writes huge exponents out in full", () => {
    expect(multiplier("1e400", "2")).toEqual(valid("2" + "0".repeat(400)));
  });
});

describe("multiplier fixes the 0.0.10 bugs", () => {
  it.each([
    ["1.05", "2", valid("2.1")],
    ["0.5", "0.2", valid("0.1")],
    ["1.20", "1.20", valid("1.44")],
    ["1e-3", "1.5", valid("0.0015")],
    ["1.5e-2", "1.5", valid("0.0225")],
    ["2.5", "1.5e-2", valid("0.0375")],
    ["1.5e-2", "1.5e2", valid("2.25")],
    ["1.5e-2", "-2", valid("-0.03")],
    ["1E3", "2", valid("2000")],
    [" 12", "2", valid("24")],
    ["1e3", "0", valid(0)],
    ["2", "-1e-3", valid("-0.002")],
    ["-1.5e-2", "2", valid("-0.03")],
    ["0x10", "2", invalidInput],
    ["Infinity", "2", invalidInput],
    ["", "5", invalidInput],
  ])("%s × %s", (a, b, expected) => {
    expect(multiplier(a, b)).toEqual(expected);
  });
});
