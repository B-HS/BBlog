import 'server-only'
import { createSearchParams } from '@lib/api/create-search-params'
import { fetchAsViewer, fetchAsViewerOrNull } from '@lib/api/viewer-fetch'
import { adminPostCountsApiSchema, postEditorApiSchema } from '@entities/post-admin.schema'
import { postListApiSchema, type PostListQuery, type PostListStatus } from '@entities/post.schema'

export const getAdminPostList = async ({
    page,
    limit,
    keyword,
    categoryId,
    tagId,
    tagIds,
    tagMatch,
    isNotice,
    isPublished,
    isHide,
    status,
}: PostListQuery & { status: PostListStatus }) =>
    fetchAsViewer(
        '/api/blog/posts',
        postListApiSchema,
        createSearchParams({
            page,
            limit,
            view: 'summary',
            keyword: keyword?.trim(),
            categoryId,
            tagId,
            tagIds,
            tagMatch,
            isNotice,
            isPublished,
            isHide,
            status,
        }),
    )

export const getPostEditorState = async (postId: number) => fetchAsViewerOrNull(`/api/blog/admin/posts/${postId}`, postEditorApiSchema)

export const getAdminPostCounts = async () => fetchAsViewer('/api/blog/admin/posts/counts', adminPostCountsApiSchema)
