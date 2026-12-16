import { ZERO_WIDTH_SPACE } from '@features/editor/editor.constant'

export const readEditorText = (root: HTMLElement) => (root.textContent ?? '').replaceAll(ZERO_WIDTH_SPACE, '')
