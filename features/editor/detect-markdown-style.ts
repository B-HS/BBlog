import { EMPTY_MARKDOWN_STYLES } from '@features/editor/editor.constant'
import type { MarkdownStyles } from '@features/editor/editor.type'

const SCAN_WINDOW = 100
const CODE_FENCE_PATTERN = /```/g
const LINK_PATTERN = /\[[^\]\n]*\]\([^)\n]*\)/g

const findBackward = (position: number, isMatch: (index: number) => boolean) => {
    for (let index = position - 1; index >= Math.max(0, position - SCAN_WINDOW); index -= 1) {
        if (isMatch(index)) return index
    }

    return -1
}

const findForward = (text: string, position: number, markerLength: number, isMatch: (index: number) => boolean) => {
    for (let index = position; index <= Math.min(text.length - markerLength, position + SCAN_WINDOW); index += 1) {
        if (isMatch(index)) return index
    }

    return -1
}

const isWrappedBy = (text: string, position: number, marker: string, isStandalone: (index: number) => boolean) => {
    const isMarkerAt = (index: number) => text.startsWith(marker, index) && isStandalone(index)

    return findBackward(position, isMarkerAt) !== -1 && findForward(text, position, marker.length, isMarkerAt) !== -1
}

export const detectMarkdownStyle = (text: string, position: number): MarkdownStyles => {
    if (!text || position < 0 || position > text.length) return EMPTY_MARKDOWN_STYLES

    const isStar = (index: number) => text[index] === '*'
    const isBoldItalic = isWrappedBy(text, position, '***', () => true)
    const isBold = isBoldItalic || isWrappedBy(text, position, '**', (index) => !isStar(index - 1) && !isStar(index + 2))
    const isItalic = isBoldItalic || isWrappedBy(text, position, '*', (index) => !isStar(index - 1) && !isStar(index + 1))
    const fenceCount = text.slice(0, position).match(CODE_FENCE_PATTERN)?.length ?? 0
    const isLink = [...text.matchAll(LINK_PATTERN)].some((match) => position >= match.index && position <= match.index + match[0].length)

    return {
        isBold,
        isItalic,
        isStrikethrough: isWrappedBy(text, position, '~~', () => true),
        isCode: fenceCount % 2 === 1,
        isLink,
    }
}
