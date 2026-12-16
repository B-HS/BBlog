import { LINE_AUDIT_MERGE_GAP_PX, LINE_AUDIT_MIN_LINE_LENGTH_PX, LINE_AUDIT_SAME_LINE_PX } from './line-audit.constant'
import type { HorizontalLine, HorizontalLineSegment } from './line-audit.type'

const toLine = (segment: HorizontalLineSegment): HorizontalLine => {
    const { kind, source, ...geometry } = segment

    return { ...geometry, kinds: [kind], sources: [source], segmentCount: 1 }
}

const extendLine = (line: HorizontalLine, segment: HorizontalLineSegment): HorizontalLine => ({
    ...line,
    left: Math.min(line.left, segment.left),
    right: Math.max(line.right, segment.right),
    kinds: line.kinds.includes(segment.kind) ? line.kinds : [...line.kinds, segment.kind],
    sources: line.sources.includes(segment.source) ? line.sources : [...line.sources, segment.source],
    segmentCount: line.segmentCount + 1,
})

const groupByRow = (segments: readonly HorizontalLineSegment[]) =>
    segments
        .toSorted((a, b) => a.y - b.y)
        .reduce<HorizontalLineSegment[][]>((rows, segment) => {
            const row = rows.at(-1)

            if (row?.[0] && segment.y - row[0].y <= LINE_AUDIT_SAME_LINE_PX) {
                return [...rows.slice(0, -1), [...row, segment]]
            }

            return [...rows, [segment]]
        }, [])

const mergeRow = (row: readonly HorizontalLineSegment[]) =>
    row
        .toSorted((a, b) => a.left - b.left)
        .reduce<HorizontalLine[]>((lines, segment) => {
            const line = lines.at(-1)

            if (line && segment.left <= line.right + LINE_AUDIT_MERGE_GAP_PX) {
                return [...lines.slice(0, -1), extendLine(line, segment)]
            }

            return [...lines, toLine(segment)]
        }, [])

/**
 * Joins horizontal segments that paint one continuous line: the same y within half a pixel, the same sticky group and horizontal ranges
 * that touch or are split only by a hairline. Lines shorter than the minimum structure length are dropped after joining.
 * @param segments - raw horizontal segments from `collectStructureLines`
 */
export const mergeHorizontalSegments = (segments: readonly HorizontalLineSegment[]) =>
    [true, false]
        .flatMap((isStickyChrome) => groupByRow(segments.filter((segment) => segment.isStickyChrome === isStickyChrome)).flatMap(mergeRow))
        .filter((line) => line.right - line.left >= LINE_AUDIT_MIN_LINE_LENGTH_PX)
        .toSorted((a, b) => a.y - b.y || a.left - b.left)
