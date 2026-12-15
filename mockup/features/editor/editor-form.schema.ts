import { z } from 'zod'
import { TITLE_MAX_LENGTH } from '@features/editor/editor.constant'

export const EDITOR_FORM_SCHEMA = z.object({
    title: z.string().trim().min(1, '제목을 입력하세요').max(TITLE_MAX_LENGTH, `제목은 ${TITLE_MAX_LENGTH}자까지 쓸 수 있습니다`),
    description: z.string().refine((value) => value.trim().length > 0, '본문을 입력하세요'),
    categoryId: z
        .number()
        .int()
        .nullable()
        .refine((value) => value !== null, '카테고리를 선택하세요'),
    tagIds: z.array(z.number().int()),
    isNotice: z.boolean(),
    isHide: z.boolean(),
    isComment: z.boolean(),
})

export type EditorFormValues = z.input<typeof EDITOR_FORM_SCHEMA>
