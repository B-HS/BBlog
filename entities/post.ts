import 'server-only'
import { createSearchParams } from '@lib/api/create-search-params'
import { fetchPublic, fetchPublicOrNull } from '@lib/api/server-fetch'
import { CACHE_TAG } from '@lib/cache/cache-tag'
import { postDetailApiSchema, postFeedApiSchema, postListApiSchema, type PostListQuery } from '@entities/post.schema'

type PublicPostListRequest = Omit<PostListQuery, 'status' | 'isPublished' | 'isHide' | 'view'>

export const getPostList = async ({ page, limit, keyword, categoryId, tagId, tagIds, tagMatch, isNotice }: PublicPostListRequest = {}) =>
    fetchPublic('/api/blog/posts', postListApiSchema, {
        query: createSearchParams({ page, limit, view: 'summary', keyword: keyword?.trim(), categoryId, tagId, tagIds, tagMatch, isNotice }),
        tags: [CACHE_TAG.POSTS],
    })

export const getPostDetail = async (postId: number) =>
    fetchPublicOrNull(`/api/blog/posts/${postId}`, postDetailApiSchema, { tags: [CACHE_TAG.POSTS, CACHE_TAG.POST(postId)] })

export const getPostFeed = async (limit?: number) =>
    fetchPublic('/api/blog/posts/feed', postFeedApiSchema, { query: createSearchParams({ limit }), tags: [CACHE_TAG.POSTS] })
