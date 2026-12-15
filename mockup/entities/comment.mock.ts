import { queryCommentList } from '@entities/comment.logic'
import { getMockVariant } from '@lib/mock/variant'

export const getCommentList = async (postId: number | string) => {
    const { viewer } = await getMockVariant()

    return queryCommentList(Number(postId), viewer)
}
