import { queryPostDetail, queryPostList } from '@entities/post.logic'
import type { PostListRequest } from '@entities/post.type'
import { getMockVariant } from '@lib/mock/variant'

export const getPostList = async (request: PostListRequest = {}) => {
    const { viewer, state } = await getMockVariant()

    return queryPostList(request, viewer, state)
}

export const getPost = async (id: number | string) => {
    const { viewer } = await getMockVariant()

    return queryPostDetail(Number(id), viewer)
}
