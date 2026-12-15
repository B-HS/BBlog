import type { IsoDateString } from '@entities/api.type'

export type CommentRecord = {
    commentId: number
    postId: number
    userId: string
    userName: string
    userImage: string | null
    comment: string
    createdAt: IsoDateString
    updatedAt: IsoDateString
    isHide: boolean
}

export type CommentCreateRequest = { postId: number; comment: string; isHide: boolean }
export type CommentUpdateRequest = { comment?: string; isHide?: boolean }
