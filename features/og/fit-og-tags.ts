import { measureOgTextEm } from '@features/og/measure-og-text'
import { OG_THEME } from '@features/og/og-theme.constant'

const TAG_PREFIX = '#'
const OVERFLOW_PREFIX = '+'

const measureTagChip = (label: string) =>
    Math.ceil(measureOgTextEm(label, 'mono') * OG_THEME.TAG_FONT_SIZE) + OG_THEME.TAG_PADDING_X * 2 + OG_THEME.LINE_WIDTH * 2

const sumChipWidths = (labels: readonly string[]) =>
    labels.reduce((width, label, index) => width + measureTagChip(label) + (index > 0 ? OG_THEME.TAG_GAP : 0), 0)

export const fitOgTags = (tags: readonly string[], availableWidth: number) => {
    const labels = tags.map((tag) => `${TAG_PREFIX}${tag}`)
    if (sumChipWidths(labels) <= availableWidth) return { labels, overflowLabel: null }

    const visibleCount = Array.from({ length: labels.length }, (_, index) => labels.length - 1 - index).find((count) => {
        const overflowLabel = `${OVERFLOW_PREFIX}${labels.length - count}`
        return sumChipWidths([...labels.slice(0, count), overflowLabel]) <= availableWidth
    })
    const count = visibleCount ?? 0

    return { labels: labels.slice(0, count), overflowLabel: `${OVERFLOW_PREFIX}${labels.length - count}` }
}
