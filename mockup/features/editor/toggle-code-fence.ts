import type { TextEdit, TextSelection } from '@features/editor/editor.type'

const FENCE = '```'

const unwrapFence = (text: string, position: number): TextEdit | null => {
    const openIndex = text.lastIndexOf(FENCE, Math.max(0, position - 1))
    const openLineEnd = text.indexOf('\n', openIndex)
    const closeIndex = text.indexOf(FENCE, Math.max(position, openLineEnd))
    if (openIndex === -1 || openLineEnd === -1 || closeIndex === -1) return null

    const closeLineEnd = text.indexOf('\n', closeIndex)
    const closeEnd = closeLineEnd === -1 ? text.length : closeLineEnd + 1
    const inner = text.slice(openLineEnd + 1, closeIndex).replace(/\n$/, '')
    const nextText = `${text.slice(0, openIndex)}${inner}${closeLineEnd === -1 ? '' : '\n'}${text.slice(closeEnd)}`
    const cursor = Math.min(openIndex + Math.max(0, position - openLineEnd - 1), openIndex + inner.length)

    return { text: nextText, selection: { start: cursor, end: cursor } }
}

export const toggleCodeFence = (text: string, { start, end }: TextSelection, isActive: boolean): TextEdit | null => {
    if (start === end && isActive) return unwrapFence(text, start)

    const before = start > 0 && text[start - 1] !== '\n' ? '\n' : ''
    const after = end < text.length && text[end] !== '\n' ? '\n' : ''
    const opening = `${before}${FENCE}\n`
    const selectedText = text.slice(start, end)
    const nextText = `${text.slice(0, start)}${opening}${selectedText}\n${FENCE}${after}${text.slice(end)}`
    const innerStart = start + opening.length

    return { text: nextText, selection: { start: innerStart, end: innerStart + selectedText.length } }
}
