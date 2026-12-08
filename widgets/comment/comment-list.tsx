'use client'

import { Empty } from '@sharpening/shadcn/components/empty'
import { FC } from 'react'
import type { CommentWithUser } from '@entities/comment'
import { CommentItem } from './comment-item'

type CommentListProps = {
    comments: CommentWithUser[]
    postId: number
}

export const CommentList: FC<CommentListProps> = ({ comments, postId }) => {
    if (comments.length === 0) {
        return <Empty title='댓글이 없습니다' className='min-h-32' />
    }

    return (
        <ul className='flex flex-col'>
            {comments.map((comment) => (
                <CommentItem key={comment.commentId} comment={comment} postId={postId} />
            ))}
        </ul>
    )
}
