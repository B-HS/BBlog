import { toEditorContent } from '@features/editor/to-editor-content'

export const writeEditorText = (root: HTMLElement, text: string) => {
    root.textContent = toEditorContent(text)
}
