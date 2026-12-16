import type { OG_FRAME_LAYOUT } from '@features/og/og-frame-layout.constant'
import { measureOgTextEm } from '@features/og/measure-og-text'
import { OG_THEME } from '@features/og/og-theme.constant'
import type { OgImageVariant } from '@lib/seo/og-image-url'

type FitOgHeadlineInput = {
    title: string
    excerpt: string
    layout: (typeof OG_FRAME_LAYOUT)[OgImageVariant]
    lineWidth: number
    bodyHeight: number
}

type MeasureLine = (value: string) => number

const ELLIPSIS = '…'
const WIDTH_SAFETY_RATIO = 1.03
const WORD_BOUNDARY_LOOKBACK = 12
const BALANCE_WIDTH_RATIOS = [0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95] as const
const WHITESPACE_PATTERN = /\s+/g
const ZERO_WIDTH_PATTERN = /[\u200B\u2060\uFEFF]/g
const TRAILING_SEPARATOR_PATTERN = /[\s,.:;·\-–—/]+$/u
const graphemeSegmenter = new Intl.Segmenter('ko', { granularity: 'grapheme' })

const toGraphemes = (text: string) => Array.from(graphemeSegmenter.segment(text), ({ segment }) => segment)

const normalizeText = (text: string) => text.replace(ZERO_WIDTH_PATTERN, '').replace(WHITESPACE_PATTERN, ' ').trim()

const createLineMeasure =
    (fontSize: number, letterSpacingEm = 0): MeasureLine =>
    (value) =>
        measureOgTextEm(value, 'sans', letterSpacingEm) * fontSize * WIDTH_SAFETY_RATIO

const splitLongWord = (word: string, lineWidth: number, measureLine: MeasureLine): string[] => {
    if (!word || measureLine(word) <= lineWidth) return [word]

    const graphemes = toGraphemes(word)
    const fittingCount = graphemes.findLastIndex((_, index) => measureLine(graphemes.slice(0, index + 1).join('')) <= lineWidth) + 1
    const headCount = Math.max(fittingCount, 1)

    return [graphemes.slice(0, headCount).join(''), ...splitLongWord(graphemes.slice(headCount).join(''), lineWidth, measureLine)]
}

const wrapText = (text: string, lineWidth: number, measureLine: MeasureLine) => {
    if (!text) return []

    const { lines, current } = text.split(' ').reduce<{ lines: string[]; current: string }>(
        (state, word) => {
            const candidate = state.current ? `${state.current} ${word}` : word
            if (measureLine(candidate) <= lineWidth) return { lines: state.lines, current: candidate }

            const chunks = splitLongWord(word, lineWidth, measureLine)
            const completedLines = state.current ? [...state.lines, state.current] : state.lines

            return { lines: [...completedLines, ...chunks.slice(0, -1)], current: chunks.at(-1) ?? '' }
        },
        { lines: [], current: '' },
    )

    return current ? [...lines, current] : lines
}

const snapToWordBoundary = (graphemes: readonly string[], count: number) => {
    if (count >= graphemes.length || graphemes[count] === ' ') return count

    const spaceIndex = graphemes.slice(0, count).lastIndexOf(' ')

    return spaceIndex > 0 && count - spaceIndex <= WORD_BOUNDARY_LOOKBACK ? spaceIndex : count
}

const truncateToLines = (text: string, maxLines: number, lineWidth: number, measureLine: MeasureLine) => {
    const graphemes = toGraphemes(text)
    const prefixCounts = Array.from({ length: graphemes.length }, (_, index) => graphemes.length - index)
    const createCandidate = (count: number) => `${graphemes.slice(0, count).join('').replace(TRAILING_SEPARATOR_PATTERN, '')}${ELLIPSIS}`
    const fittingCount = prefixCounts.find((count) => wrapText(createCandidate(count), lineWidth, measureLine).length <= maxLines)

    return fittingCount ? createCandidate(snapToWordBoundary(graphemes, fittingCount)) : ELLIPSIS
}

const balanceLines = (lines: string[], text: string, lineWidth: number, measureLine: MeasureLine) =>
    BALANCE_WIDTH_RATIOS.map((ratio) => wrapText(text, lineWidth * ratio, measureLine)).find((candidate) => candidate.length === lines.length) ??
    lines

const hasLongWord = (text: string, lineWidth: number, measureLine: MeasureLine) => text.split(' ').some((word) => measureLine(word) > lineWidth)

export const fitOgHeadline = ({ title, excerpt, layout, lineWidth, bodyHeight }: FitOgHeadlineInput) => {
    const titleText = normalizeText(title)
    const excerptText = normalizeText(excerpt)
    const excerptLineHeight = layout.excerptFontSize * OG_THEME.EXCERPT_LINE_HEIGHT
    const measureExcerptLine = createLineMeasure(layout.excerptFontSize)
    const excerptNeededLines = Math.min(layout.excerptMaxLines, wrapText(excerptText, lineWidth, measureExcerptLine).length)
    const excerptReservedHeight = excerptNeededLines > 0 ? excerptNeededLines * excerptLineHeight + layout.bodyGap : 0
    const titleLayouts = layout.titleFontSizes.map((fontSize) => {
        const measureLine = createLineMeasure(fontSize, OG_THEME.TITLE_LETTER_SPACING_EM)
        const lineHeight = fontSize * OG_THEME.TITLE_LINE_HEIGHT
        const allowedLines = Math.max(1, Math.min(layout.titleMaxLines, Math.floor((bodyHeight - excerptReservedHeight) / lineHeight)))

        return { fontSize, measureLine, lineHeight, allowedLines, lines: wrapText(titleText, lineWidth, measureLine) }
    })
    const fittingLayout = titleLayouts.find(({ lines, allowedLines }) => lines.length <= allowedLines)
    const chosenLayout = fittingLayout ?? titleLayouts.at(-1)
    if (!chosenLayout) {
        return {
            title: { lines: [titleText], fontSize: 0 },
            excerpt: { text: excerptText, lineCount: 0, isBreakWord: false },
        }
    }

    const titleLines = fittingLayout
        ? balanceLines(fittingLayout.lines, titleText, lineWidth, fittingLayout.measureLine)
        : wrapText(truncateToLines(titleText, chosenLayout.allowedLines, lineWidth, chosenLayout.measureLine), lineWidth, chosenLayout.measureLine)
    const excerptSpace = bodyHeight - titleLines.length * chosenLayout.lineHeight - layout.bodyGap
    const excerptLineCount = excerptText ? Math.min(layout.excerptMaxLines, Math.max(0, Math.floor(excerptSpace / excerptLineHeight))) : 0

    return {
        title: { lines: titleLines, fontSize: chosenLayout.fontSize },
        excerpt: { text: excerptText, lineCount: excerptLineCount, isBreakWord: hasLongWord(excerptText, lineWidth, measureExcerptLine) },
    }
}
