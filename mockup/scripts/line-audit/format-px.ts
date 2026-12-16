const DECIMAL_SCALE = 10

/**
 * Rounds a layout length to one decimal place for console output.
 * @param value - length in CSS pixels
 */
export const formatPx = (value: number) => String(Math.round(value * DECIMAL_SCALE) / DECIMAL_SCALE)
