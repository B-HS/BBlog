import { describeHorizontalLine } from './describe-horizontal-line'
import { formatPx } from './format-px'
import type { HorizontalDouble } from './line-audit.type'

/**
 * Formats one doubled horizontal line as three console lines: the offset, then each line with its kind, y, horizontal range and source.
 * @param double - pair from `findHorizontalDoubles`
 * @param indent - prefix put before every line
 */
export const formatHorizontalDouble = (double: HorizontalDouble, indent: string) => [
    `${indent}double horizontal ${formatPx(double.dy)}px`,
    `${indent}  a: ${describeHorizontalLine(double.a)}`,
    `${indent}  b: ${describeHorizontalLine(double.b)}`,
]
