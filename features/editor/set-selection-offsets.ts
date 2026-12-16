import type { TextSelection } from '@features/editor/editor.type'

const locateOffset = (root: HTMLElement, offset: number) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    let remaining = offset
    let lastText: Text | null = null

    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const length = node.textContent?.length ?? 0
        if (remaining <= length) return { node, offset: remaining }

        remaining -= length
        lastText = node instanceof Text ? node : lastText
    }

    if (lastText) return { node: lastText, offset: lastText.length }

    return { node: root, offset: 0 }
}

export const setSelectionOffsets = (root: HTMLElement, { start, end }: TextSelection) => {
    const selection = window.getSelection()
    if (!selection) return

    const startPoint = locateOffset(root, start)
    const endPoint = locateOffset(root, end)
    const range = document.createRange()
    range.setStart(startPoint.node, startPoint.offset)
    range.setEnd(endPoint.node, endPoint.offset)
    selection.removeAllRanges()
    selection.addRange(range)
}
