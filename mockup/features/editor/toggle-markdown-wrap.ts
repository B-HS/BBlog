import type { TextEdit, TextSelection } from '@features/editor/editor.type'

const SCAN_WINDOW = 100

const removeDelimiters = (text: string, position: number, prefix: string, suffix: string) => {
    const searchFrom = Math.max(0, position - prefix.length - SCAN_WINDOW)
    const startIndex = text.lastIndexOf(prefix, position - prefix.length)
    if (startIndex < searchFrom) return null

    const endIndex = text.indexOf(suffix, position)
    if (endIndex === -1 || endIndex > position + SCAN_WINDOW) return null

    const nextText = `${text.slice(0, startIndex)}${text.slice(startIndex + prefix.length, endIndex)}${text.slice(endIndex + suffix.length)}`

    return { text: nextText, selection: { start: startIndex, end: startIndex } }
}

export const toggleMarkdownWrap = (
    text: string,
    { start, end }: TextSelection,
    prefix: string,
    suffix: string,
    isActive: boolean,
): TextEdit | null => {
    const selectedText = text.slice(start, end)

    if (!selectedText && isActive) return removeDelimiters(text, start, prefix, suffix)

    if (!selectedText) {
        const cursor = start + prefix.length

        return { text: `${text.slice(0, start)}${prefix}${suffix}${text.slice(end)}`, selection: { start: cursor, end: cursor } }
    }

    const isWrapped = selectedText.length >= prefix.length + suffix.length && selectedText.startsWith(prefix) && selectedText.endsWith(suffix)

    if (isWrapped) {
        const inner = selectedText.slice(prefix.length, selectedText.length - suffix.length)

        return { text: `${text.slice(0, start)}${inner}${text.slice(end)}`, selection: { start, end: start + inner.length } }
    }

    return {
        text: `${text.slice(0, start)}${prefix}${selectedText}${suffix}${text.slice(end)}`,
        selection: { start: start + prefix.length, end: start + prefix.length + selectedText.length },
    }
}
