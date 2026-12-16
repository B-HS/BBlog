import { LINE_AUDIT_END_TOLERANCE_PX } from './line-audit.constant'
import type { HorizontalLine, HorizontalLineSegment, OpenLineEnd, VerticalLine, VerticalLineSegment } from './line-audit.type'

type OpenLineEndInput = {
    verticalLines: readonly VerticalLine[]
    verticalSegments: readonly VerticalLineSegment[]
    horizontalLines: readonly HorizontalLine[]
    horizontalSegments: readonly HorizontalLineSegment[]
    viewportWidth: number
    documentHeight: number
}

const isWithin = (value: number, start: number, end: number) =>
    value >= start - LINE_AUDIT_END_TOLERANCE_PX && value <= end + LINE_AUDIT_END_TOLERANCE_PX

const isMeetingVerticalEnd = (line: VerticalLine, y: number) => (segment: HorizontalLineSegment) =>
    isWithin(y, segment.y, segment.y + segment.height) &&
    segment.left <= line.x + line.width + LINE_AUDIT_END_TOLERANCE_PX &&
    segment.right >= line.x - LINE_AUDIT_END_TOLERANCE_PX

const isMeetingHorizontalEnd = (line: HorizontalLine, x: number) => (segment: VerticalLineSegment) =>
    isWithin(x, segment.x, segment.x + segment.width) &&
    segment.top <= line.y + line.height + LINE_AUDIT_END_TOLERANCE_PX &&
    segment.bottom >= line.y - LINE_AUDIT_END_TOLERANCE_PX

const findVerticalOpenEnds = ({ verticalLines, horizontalSegments, documentHeight }: OpenLineEndInput) =>
    verticalLines.flatMap((line) =>
        [
            { side: 'top' as const, position: line.top, isOnEdge: line.top <= LINE_AUDIT_END_TOLERANCE_PX },
            { side: 'bottom' as const, position: line.bottom, isOnEdge: line.bottom >= documentHeight - LINE_AUDIT_END_TOLERANCE_PX },
        ]
            .filter((end) => !end.isOnEdge && !horizontalSegments.some(isMeetingVerticalEnd(line, end.position)))
            .map(({ side, position }): OpenLineEnd => ({ orientation: 'vertical', side, position, line })),
    )

const findHorizontalOpenEnds = ({ horizontalLines, verticalSegments, viewportWidth }: OpenLineEndInput) =>
    horizontalLines.flatMap((line) => {
        const ends = [
            { side: 'left' as const, position: line.left, isOnEdge: line.left <= LINE_AUDIT_END_TOLERANCE_PX },
            { side: 'right' as const, position: line.right, isOnEdge: line.right >= viewportWidth - LINE_AUDIT_END_TOLERANCE_PX },
        ].map((end) => ({ ...end, isOpen: !end.isOnEdge && !verticalSegments.some(isMeetingHorizontalEnd(line, end.position)) }))
        const isInset = ends.every((end) => end.isOpen)

        return isInset
            ? []
            : ends.filter((end) => end.isOpen).map(({ side, position }): OpenLineEnd => ({ orientation: 'horizontal', side, position, line }))
    })

/**
 * Finds structure line ends that stop in mid-air.
 * A vertical end is closed when a horizontal line (one-sided border, hairline row gap or filled rule) passes through or touches it, or
 * when it lies on the top or bottom edge of the document; a cell whose bottom border is missing leaves the line on its side open.
 * A horizontal end is closed when a vertical line touches it or when it lies on the left or right edge of the viewport. A horizontal
 * line with both ends free is a line drawn inside a cell (a heading rule, a divider in text) and is not reported; one attached on a
 * single side hangs off the structure and is.
 * @param input - joined lines, raw segments of the other direction, viewport width and document height
 */
export const findOpenLineEnds = (input: OpenLineEndInput) => [...findVerticalOpenEnds(input), ...findHorizontalOpenEnds(input)]
