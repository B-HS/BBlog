import { LINE_AUDIT_MERGE_GAP_PX, LINE_AUDIT_MIN_LINE_LENGTH_PX, LINE_AUDIT_SAME_LINE_PX } from './line-audit.constant'
import type { VerticalLine, VerticalLineSegment } from './line-audit.type'

const toLine = (segment: VerticalLineSegment): VerticalLine => {
    const { kind, source, ...geometry } = segment

    return { ...geometry, kinds: [kind], sources: [source], segmentCount: 1 }
}

const extendLine = (line: VerticalLine, segment: VerticalLineSegment): VerticalLine => ({
    ...line,
    top: Math.min(line.top, segment.top),
    bottom: Math.max(line.bottom, segment.bottom),
    reachTop: Math.min(line.reachTop, segment.reachTop),
    reachBottom: Math.max(line.reachBottom, segment.reachBottom),
    isInScroller: line.isInScroller || segment.isInScroller,
    kinds: line.kinds.includes(segment.kind) ? line.kinds : [...line.kinds, segment.kind],
    sources: line.sources.includes(segment.source) ? line.sources : [...line.sources, segment.source],
    segmentCount: line.segmentCount + 1,
})

const groupByColumn = (segments: readonly VerticalLineSegment[]) =>
    segments
        .toSorted((a, b) => a.x - b.x)
        .reduce<VerticalLineSegment[][]>((columns, segment) => {
            const column = columns.at(-1)

            if (column?.[0] && segment.x - column[0].x <= LINE_AUDIT_SAME_LINE_PX) {
                return [...columns.slice(0, -1), [...column, segment]]
            }

            return [...columns, [segment]]
        }, [])

const mergeColumn = (column: readonly VerticalLineSegment[]) =>
    column
        .toSorted((a, b) => a.top - b.top)
        .reduce<VerticalLine[]>((lines, segment) => {
            const line = lines.at(-1)

            if (line && segment.top <= line.bottom + LINE_AUDIT_MERGE_GAP_PX) {
                return [...lines.slice(0, -1), extendLine(line, segment)]
            }

            return [...lines, toLine(segment)]
        }, [])

/**
 * Joins segments that paint one continuous line: the same x within half a pixel, the same sticky group and vertical ranges that touch
 * or are split only by a hairline. Lines shorter than the minimum structure height are dropped after joining.
 * @param segments - raw segments from `collectVerticalLines`
 */
export const mergeVerticalSegments = (segments: readonly VerticalLineSegment[]) =>
    [true, false]
        .flatMap((isStickyChrome) => groupByColumn(segments.filter((segment) => segment.isStickyChrome === isStickyChrome)).flatMap(mergeColumn))
        .filter((line) => line.bottom - line.top >= LINE_AUDIT_MIN_LINE_LENGTH_PX)
        .toSorted((a, b) => a.top - b.top || a.x - b.x)
