import type { FC } from 'react'
import { getCommentList } from '@entities/comment.mock'
import type { PostDetail } from '@entities/post.type'
import { getSession } from '@entities/session.mock'
import { COMMENT_SECTION_ID, COMMENT_TITLE_ID } from '@features/comment/comment.constant'
import { CommentCount } from '@features/comment/comment-count.client'
import { CommentThread } from '@features/comment/comment-thread.client'
import { formatDateTime } from '@lib/format/date'
import type { MockState } from '@lib/mock/variant.constant'
import { SectionBar } from '@widgets/section-bar/section-bar'

type CommentSectionProps = {
    post: Pick<PostDetail, 'postId' | 'isComment'>
    blockState: MockState
    className?: string
}

const SIGN_IN_VIEWER = 'user'

export const CommentSection: FC<CommentSectionProps> = async ({ post, blockState, className }) => {
    const [records, session] = await Promise.all([getCommentList(post.postId), getSession()])
    const comments =
        blockState === 'normal'
            ? records.map((record) => ({
                  commentId: record.commentId,
                  userId: record.userId,
                  userName: record.userName,
                  userImage: record.userImage,
                  comment: record.comment,
                  isHide: record.isHide,
                  createdAt: record.createdAt,
                  dateTimeLabel: formatDateTime(record.createdAt),
                  isEdited: record.updatedAt !== record.createdAt,
              }))
            : []
    const viewer = session
        ? { id: session.user.id, name: session.user.name, image: session.user.image, isAdmin: session.user.role === 'admin' }
        : null

    return (
        <CommentThread
            key={blockState}
            sectionBar={<SectionBar eyebrow='COMMENTS' title='댓글' titleId={COMMENT_TITLE_ID} count={<CommentCount />} />}
            initialComments={comments}
            viewer={viewer}
            isClosed={!post.isComment}
            blockState={blockState}
            signInHref={`/article/${post.postId}?as=${SIGN_IN_VIEWER}#${COMMENT_SECTION_ID}`}
            className={className}
        />
    )
}
