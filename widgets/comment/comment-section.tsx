import type { FC } from 'react'
import type { CommentRecord } from '@entities/comment.schema'
import type { PostDetail } from '@entities/post.schema'
import { CommentCount } from '@features/comment/comment-count.client'
import { CommentThread } from '@features/comment/comment-thread.client'
import { COMMENT_TITLE_ID } from '@features/comment/comment.constant'
import { SectionBar } from '@widgets/section-bar/section-bar'

type CommentSectionProps = {
    post: Pick<PostDetail, 'postId' | 'isComment'>
    comments: readonly CommentRecord[]
    className?: string
}

export const CommentSection: FC<CommentSectionProps> = ({ post, comments, className }) => (
    <CommentThread
        sectionBar={<SectionBar eyebrow='COMMENTS' title='댓글' titleId={COMMENT_TITLE_ID} count={<CommentCount />} />}
        postId={post.postId}
        serverComments={comments}
        isClosed={!post.isComment}
        className={className}
    />
)
