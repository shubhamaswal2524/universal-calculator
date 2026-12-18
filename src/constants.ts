export const VALID = "valid";
export const INVALID_TYPE = "invalid , expected numbers as string !";
export const INVALID_INPUT = "invalid input";

/**
 * Caps exponents so a short input like "1e1000000000" can't expand into gigabytes of digits.
 * Plain-written numbers have no exponent, so every output can always be passed back in as an input.
 */
export const MAX_EXPONENT = 1_000_000;
export const MAX_PRECISION = 1_000_000;
export const DEFAULT_PRECISION = 20;
