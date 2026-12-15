import type { LineMismatch, VerticalLine } from './line-audit.type'

const DECIMAL_SCALE = 10

const formatPx = (value: number) => String(Math.round(value * DECIMAL_SCALE) / DECIMAL_SCALE)

const describeLine = (line: VerticalLine) => {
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

/**
 * Formats one mismatch as three console lines: the kind with the offset, then each line with its flags, kind, x, vertical range and source.
 * @param mismatch - pair from `findLineMismatches`
 * @param indent - prefix put before every line
 */
export const formatLineMismatch = (mismatch: LineMismatch, indent: string) => [
    `${indent}${mismatch.kind} ${formatPx(mismatch.dx)}px`,
    `${indent}  a: ${describeLine(mismatch.a)}`,
    `${indent}  b: ${describeLine(mismatch.b)}`,
]
