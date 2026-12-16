import { describeVerticalLine } from './describe-vertical-line'
import { formatPx } from './format-px'
import type { LineMismatch } from './line-audit.type'

/**
 * Formats one mismatch as three console lines: the kind with the offset, then each line with its flags, kind, x, vertical range and source.
 * @param mismatch - pair from `findLineMismatches`
 * @param indent - prefix put before every line
 */
export const formatLineMismatch = (mismatch: LineMismatch, indent: string) => [
    `${indent}${mismatch.kind} ${formatPx(mismatch.dx)}px`,
    `${indent}  a: ${describeVerticalLine(mismatch.a)}`,
    `${indent}  b: ${describeVerticalLine(mismatch.b)}`,
]
