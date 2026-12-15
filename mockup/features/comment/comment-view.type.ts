import type { CommentRecord } from '@entities/comment.type'

export type CommentView = Pick<CommentRecord, 'commentId' | 'userId' | 'userName' | 'userImage' | 'comment' | 'isHide' | 'createdAt'> & {
    dateTimeLabel: string
    isEdited: boolean
}

export type CommentViewer = {
    id: string
    name: string
    image: string | null
    isAdmin: boolean
}
