import { describeHorizontalLine } from './describe-horizontal-line'
import { describeVerticalLine } from './describe-vertical-line'
import { formatPx } from './format-px'
import type { OpenLineEnd } from './line-audit.type'

/**
 * Formats one open end as two console lines: which end of which kind of line is open and where, then the line with its kind,
 * position, extent and source.
 * @param openEnd - end from `findOpenLineEnds`
 * @param indent - prefix put before every line
 */
export const formatOpenLineEnd = (openEnd: OpenLineEnd, indent: string) => {
    if (openEnd.orientation === 'vertical') {
        return [
            `${indent}open ${openEnd.side} end of a vertical line at y=${formatPx(openEnd.position)}`,
            `${indent}  line: ${describeVerticalLine(openEnd.line)}`,
        ]
    }

    return [
        `${indent}open ${openEnd.side} end of a horizontal line at x=${formatPx(openEnd.position)}`,
        `${indent}  line: ${describeHorizontalLine(openEnd.line)}`,
    ]
}
