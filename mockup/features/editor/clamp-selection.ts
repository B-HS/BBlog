import type { TextSelection } from '@features/editor/editor.type'

export const clampSelection = (text: string, { start, end }: TextSelection): TextSelection => {
    const clampedStart = Math.max(0, Math.min(text.length, start))

    return { start: clampedStart, end: Math.max(clampedStart, Math.min(text.length, end)) }
}
