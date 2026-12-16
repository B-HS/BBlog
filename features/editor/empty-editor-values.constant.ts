import type { EditorFormValues } from '@features/editor/editor-form.schema'

export const EMPTY_EDITOR_VALUES = {
    title: '',
    description: '',
    categoryId: null,
    tagIds: [],
    isNotice: false,
    isHide: false,
    isComment: true,
} satisfies EditorFormValues
