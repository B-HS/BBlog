import { z } from 'zod'
import { BODY_MAX_LENGTH, TAG_MAX_COUNT, TITLE_MAX_LENGTH } from '@features/editor/editor.constant'

export const EDITOR_DRAFT_SCHEMA = z.object({
    title: z.string().max(TITLE_MAX_LENGTH, `제목은 ${TITLE_MAX_LENGTH}자까지 쓸 수 있습니다`),
    description: z.string().max(BODY_MAX_LENGTH, `본문은 ${BODY_MAX_LENGTH.toLocaleString('ko-KR')}자까지 쓸 수 있습니다`),
    categoryId: z.number().int().positive().nullable(),
    tagIds: z.array(z.number().int().positive()).max(TAG_MAX_COUNT, `태그는 ${TAG_MAX_COUNT}개까지 고를 수 있습니다`),
    isNotice: z.boolean(),
    isHide: z.boolean(),
    isComment: z.boolean(),
})
