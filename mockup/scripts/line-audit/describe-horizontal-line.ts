import { formatPx } from './format-px'
import type { HorizontalLine } from './line-audit.type'

/**
 * Describes one merged horizontal line on a single console line: sticky flag, kinds, y, horizontal range and the first source with the
 * count of the other sources joined into it.
 * @param line - merged line from `mergeHorizontalSegments`
 */
export const describeHorizontalLine = (line: HorizontalLine) => {
    const extraSources = line.sources.length > 1 ? ` (+${line.sources.length - 1} more)` : ''

    return [
        line.isStickyChrome ? '[sticky]' : null,
        line.kinds.join('+'),
        `y=${formatPx(line.y)}`,
        `x=${formatPx(line.left)}-${formatPx(line.right)}`,
        `${line.sources[0] ?? '-'}${extraSources}`,
    ]
        .filter((part) => part !== null)
        .join(' ')
}
