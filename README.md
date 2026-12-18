# universal-calci-pro

Exact addition, subtraction, multiplication and division for numbers of any size. Results are never rounded by floating point and never switch to e-notation.

### [Shubham Aswal](https://www.linkedin.com/in/shubham-aswal-528462130)

## Installation

```
npm install --save universal-calci-pro
```

## Usage

```ts
import { adder, divider, multiplier, subtractor } from "universal-calci-pro";

adder("0.1", "0.2");                 // { input: "valid", output: "0.3" }
subtractor("1e21", "1");             // { input: "valid", output: "999999999999999999999" }
multiplier("1.5e-30", "2");          // { input: "valid", output: "0.000000000000000000000000000003" }
divider("1", "3");                   // { input: "valid", output: "0.33333333333333333333" }
divider("2", "3", 2);                // { input: "valid", output: "0.67" }

multiplier("5", "0");                // { input: "valid", output: 0 }
divider("5", "0");                   // { input: "invalid input", output: 0 }
multiplier("abc", "2");              // { input: "invalid input", output: 0 }
multiplier(5, 2);                    // { input: "invalid , expected numbers as string !", output: 0 }
```

Pass numbers as strings. A JavaScript `number` like `0.1` is already imprecise before the calculator sees it.

## API

Every function returns `{ input: string; output: string | number }`:

| `input` | `output` |
| --- | --- |
| `"valid"` | The result as a plain decimal string, or the number `0` when the result is zero |
| `"invalid input"` | `0` — an input isn't a number, you divided by zero, or the result would be too large |
| `"invalid , expected numbers as string !"` | `0` — an input isn't a string |

- `adder(a, b)` returns `a + b`
- `subtractor(a, b)` returns `a - b`
- `multiplier(a, b)` returns `a × b`
- `divider(a, b, precision = 20)` returns `a ÷ b` rounded half away from zero to `precision` decimal places (0 to 1,000,000)

Accepted inputs: optional sign, digits with an optional decimal point, and an optional exponent, with surrounding whitespace ignored. Examples: `"42"`, `"-0.5"`, `"+.5"`, `"5."`, `"1.5e-30"`, `"2E+10"`.

Results never contain trailing zeros or e-notation, and any result can be passed back in as an input. Exponents are limited to ±1,000,000, so inputs like `"1e1000000000"` are rejected instead of exhausting memory (zero is always accepted, so `"0e1000000000"` is `0`).

## Upgrading from 0.x

The function signatures and the `{ input, output }` shape are unchanged. These results changed because they were wrong in 0.x:

- Trailing zeros are removed: `multiplier("1.05", "2")` returns `"2.1"` (was `"2.10"`).
- Negative exponents with decimals are correct: `multiplier("1e-3", "1.5")` returns `"0.0015"` (was `"0.15"`).
- Inputs that used to crash now return a result: `multiplier("1e3", "0")` returns `0`.
- Uppercase exponents and surrounding whitespace work: `multiplier("1E3", "2")` returns `"2000"`.
- Inputs that aren't decimal numbers, such as `""`, `"0x10"` and `"Infinity"`, now return `"invalid input"`.

## Requirements

Uses native `BigInt`: Node.js 10.4 or later and every modern browser.
