import type { EditorFormValues } from '@features/editor/editor-form.schema'

export const isSameEditorValues = (left: EditorFormValues, right: EditorFormValues) =>
    left.title === right.title &&
    left.description === right.description &&
    left.categoryId === right.categoryId &&
    left.isNotice === right.isNotice &&
    left.isHide === right.isHide &&
    left.isComment === right.isComment &&
    left.tagIds.length === right.tagIds.length &&
    left.tagIds.every((tagId, index) => tagId === right.tagIds[index])
