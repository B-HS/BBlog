import { LINE_AUDIT_DOUBLE_LINE_MAX_PX, LINE_AUDIT_OVERLAP_TOLERANCE_PX, LINE_AUDIT_SAME_LINE_PX } from './line-audit.constant'
import type { HorizontalDouble, HorizontalLine } from './line-audit.type'

const readOverlap = (a: HorizontalLine, b: HorizontalLine) => Math.min(a.right, b.right) - Math.max(a.left, b.left)

/**
 * Pairs horizontal lines that paint as one thick or doubled line: two lines over the same horizontal range whose rows are at most two
 * pixels apart but not on the same row (a row border right above a gap or another border).
 * @param lines - merged horizontal lines from `mergeHorizontalSegments`, sorted by y
 */
export const findHorizontalDoubles = (lines: readonly HorizontalLine[]) =>
    lines.flatMap((a, index) =>
        lines
            .slice(index + 1)
            .filter((b) => {
                const dy = Math.abs(b.y - a.y)

                return dy > LINE_AUDIT_SAME_LINE_PX && dy <= LINE_AUDIT_DOUBLE_LINE_MAX_PX && readOverlap(a, b) > LINE_AUDIT_OVERLAP_TOLERANCE_PX
            })
            .map((b): HorizontalDouble => ({ dy: Math.abs(b.y - a.y), a, b })),
    )
