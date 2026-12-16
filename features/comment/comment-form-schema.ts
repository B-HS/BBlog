import { z } from 'zod'
import { COMMENT_MAX_LENGTH } from '@features/comment/comment.constant'

export const commentFormSchema = z.object({
    comment: z.string().trim().min(1, '댓글을 입력하세요').max(COMMENT_MAX_LENGTH, `댓글은 ${COMMENT_MAX_LENGTH}자까지 쓸 수 있습니다`),
    isHide: z.boolean(),
})
