import { formatPx } from './format-px'
import type { VerticalLine } from './line-audit.type'

/**
 * Describes one merged vertical line on a single console line: flags, kinds, x, vertical range and the first source with the count of
 * the other sources joined into it.
 * @param line - merged line from `mergeVerticalSegments`
 */
export const describeVerticalLine = (line: VerticalLine) => {
    const flags = [line.isStickyChrome ? 'sticky' : null, line.isInScroller ? 'h-scroll' : null].filter((flag) => flag !== null)
    const extraSources = line.sources.length > 1 ? ` (+${line.sources.length - 1} more)` : ''

    return [
        flags.length > 0 ? `[${flags.join(',')}]` : null,
        line.kinds.join('+'),
        `x=${formatPx(line.x)}`,
        `y=${formatPx(line.top)}-${formatPx(line.bottom)}`,
        `${line.sources[0] ?? '-'}${extraSources}`,
    ]
        .filter((part) => part !== null)
        .join(' ')
}
