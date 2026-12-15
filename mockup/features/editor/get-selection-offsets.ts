import { ZERO_WIDTH_SPACE } from '@features/editor/editor.constant'
import type { TextSelection } from '@features/editor/editor.type'

const measureOffset = (root: HTMLElement, node: Node, offset: number) => {
    const range = document.createRange()
    range.selectNodeContents(root)
    range.setEnd(node, offset)

    return range.toString().replaceAll(ZERO_WIDTH_SPACE, '').length
}

export const getSelectionOffsets = (root: HTMLElement): TextSelection | null => {
    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0) return null

    const range = selection.getRangeAt(0)
    if (!root.contains(range.startContainer) || !root.contains(range.endContainer)) return null

    return {
        start: measureOffset(root, range.startContainer, range.startOffset),
        end: measureOffset(root, range.endContainer, range.endOffset),
    }
}
