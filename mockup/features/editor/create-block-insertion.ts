import type { TextEdit } from '@features/editor/editor.type'
import { replaceSelection } from '@features/editor/replace-selection'

export const createBlockInsertion = (text: string, position: number, block: string): TextEdit => {
    const before = position > 0 && text[position - 1] !== '\n' ? '\n' : ''
    const after = position < text.length && text[position] !== '\n' ? '\n' : ''

    return replaceSelection(text, { start: position, end: position }, `${before}${block}${after}`)
}
