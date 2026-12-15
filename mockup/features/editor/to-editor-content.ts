import { ZERO_WIDTH_SPACE } from '@features/editor/editor.constant'

export const toEditorContent = (text: string) => (text.endsWith('\n') ? `${text}${ZERO_WIDTH_SPACE}` : text)
