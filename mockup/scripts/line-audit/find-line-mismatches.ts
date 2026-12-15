import { LINE_AUDIT_DOUBLE_LINE_MAX_PX, LINE_AUDIT_OVERLAP_TOLERANCE_PX, LINE_AUDIT_SAME_LINE_PX } from './line-audit.constant'
import type { LineAuditOptions, LineMismatch, VerticalLine } from './line-audit.type'

const readOverlap = (a: VerticalLine, b: VerticalLine) => Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)

const readReachDistance = (a: VerticalLine, b: VerticalLine) => Math.max(0, Math.max(a.reachTop, b.reachTop) - Math.min(a.reachBottom, b.reachBottom))

const orientPair = (a: VerticalLine, b: VerticalLine) => {
    if (a.isStickyChrome !== b.isStickyChrome) return a.isStickyChrome ? [a, b] : [b, a]

    return a.top <= b.top ? [a, b] : [b, a]
}

const compareMismatch = (left: LineMismatch, right: LineMismatch) =>
    Number(left.kind === 'near') - Number(right.kind === 'near') ||
    Math.min(left.a.top, left.b.top) - Math.min(right.a.top, right.b.top) ||
    left.b.top - right.b.top ||
    left.a.x - right.a.x

const toMismatch = (first: VerticalLine, second: VerticalLine, { thresholdPx, visibleHeightPx }: LineAuditOptions): LineMismatch[] => {
    const [a, b] = orientPair(first, second)
    const dx = Math.abs(first.x - second.x)

    if (!a || !b || dx <= LINE_AUDIT_SAME_LINE_PX) return []

    if (readOverlap(a, b) > LINE_AUDIT_OVERLAP_TOLERANCE_PX) {
        return dx <= LINE_AUDIT_DOUBLE_LINE_MAX_PX ? [{ kind: 'double', dx, a, b }] : []
    }

    const canShareScreen = a.isStickyChrome || b.isStickyChrome || readReachDistance(a, b) < visibleHeightPx

    return dx < thresholdPx && canShareScreen ? [{ kind: 'near', dx, a, b }] : []
}

/**
 * Pairs lines that read as one line drawn slightly off. `near`: two lines that do not share a row (their vertical ranges do not
 * overlap), sit closer than the threshold but not on the same x, and can appear on one screen (a sticky chrome line meets every line).
 * `double`: two lines in the same row at most two pixels apart, which paint as a thick or doubled line.
 * @param lines - merged lines from `mergeVerticalSegments`
 * @param options - near threshold and the screen height that decides whether two lines can be seen together
 */
export const findLineMismatches = (lines: readonly VerticalLine[], options: LineAuditOptions) =>
    lines.flatMap((first, index) => lines.slice(index + 1).flatMap((second) => toMismatch(first, second, options))).toSorted(compareMismatch)
