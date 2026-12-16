import { LINK_TEXT_PLACEHOLDER, LINK_URL_PLACEHOLDER } from '@features/editor/editor.constant'
import type { TextEdit, TextSelection } from '@features/editor/editor.type'

const LINK_URL_OFFSET = '[]('.length

export const createLinkMarkdown = (text: string, { start, end }: TextSelection): TextEdit => {
    const selectedText = text.slice(start, end)
    const trimmedText = selectedText.trim()
    const leadingSpaces = /^\s*/.exec(selectedText)?.[0] ?? ''
    const trailingSpaces = trimmedText ? (/\s*$/.exec(selectedText)?.[0] ?? '') : ''
    const linkText = trimmedText || LINK_TEXT_PLACEHOLDER
    const linkMarkdown = `${leadingSpaces}[${linkText}](${LINK_URL_PLACEHOLDER})${trailingSpaces}`
    const linkStart = start + leadingSpaces.length
    const urlStart = linkStart + linkText.length + LINK_URL_OFFSET

    return {
        text: `${text.slice(0, start)}${linkMarkdown}${text.slice(end)}`,
        selection: trimmedText
            ? { start: urlStart, end: urlStart + LINK_URL_PLACEHOLDER.length }
            : { start: linkStart + 1, end: linkStart + 1 + linkText.length },
    }
}
