import { COMMENT_FIXTURES } from '@entities/comment.fixture'
import type { CommentRecord } from '@entities/comment.type'
import { SESSION_BY_VIEWER } from '@entities/session.fixture'
import type { MockViewer } from '@lib/mock/variant.constant'

export const queryCommentList = (postId: number, viewer: MockViewer): CommentRecord[] => {
    const viewerId = SESSION_BY_VIEWER[viewer]?.user.id
    const canReadAll = viewer === 'admin'

    return COMMENT_FIXTURES.filter((comment) => comment.postId === postId)
        .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt) || b.commentId - a.commentId)
        .map((comment) => {
            const canRead = !comment.isHide || canReadAll || comment.userId === viewerId

            return canRead ? comment : { ...comment, comment: '' }
        })
}
