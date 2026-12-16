import { z } from 'zod'
import { TITLE_MAX_LENGTH } from '@features/editor/editor.constant'
import { EDITOR_DRAFT_SCHEMA } from '@features/editor/editor-draft.schema'

export const EDITOR_FORM_SCHEMA = EDITOR_DRAFT_SCHEMA.extend({
    title: z.string().trim().min(1, '제목을 입력하세요').max(TITLE_MAX_LENGTH, `제목은 ${TITLE_MAX_LENGTH}자까지 쓸 수 있습니다`),
    description: EDITOR_DRAFT_SCHEMA.shape.description.refine((value) => value.trim().length > 0, '본문을 입력하세요'),
    categoryId: EDITOR_DRAFT_SCHEMA.shape.categoryId.refine((value) => value !== null, '카테고리를 선택하세요'),
})

export type EditorFormValues = z.input<typeof EDITOR_FORM_SCHEMA>
