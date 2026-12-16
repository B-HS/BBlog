import { isAdminViewer, requireAdminUser } from '../auth/mock-session'
import { rootBody, rootDataItems } from '../contract/contract-target'
import { isPublicPost, matchesPostListStatus } from '../domain/post-status'
import { comparePublishedDesc, findAdjacentPosts, findPostDraft, toFeedPost, toPostDetail, toPostListItem, toPostSummary } from '../domain/post-view'
import { createPost, discardPostDraft, findPostOrThrow, publishPost, savePostDraft, unpublishPost, updatePost } from '../domain/post-write'
import { createMockApiError } from '../http/mock-api-error'
import { paginatedResult, successResult } from '../http/mock-result'
import { jsonRoute, rawRoute, type MockRouteContext } from '../http/mock-route'
import { parseInput, readJsonBody, readQuery } from '../http/request-input'
import {
    postCreateSchema,
    postDraftSaveSchema,
    postFeedQuerySchema,
    postListQuerySchema,
    postPublishSchema,
    postUnpublishSchema,
    postUpdateSchema,
    type PostListQueryInput,
} from '../http/request-schema'
import { renderPostThumbnail } from '../assets/post-thumbnail'
import type { MockData, MockPost } from '../state/mock-data.type'
import { getMockNow, truncateToSecond } from '../state/mock-clock'
import { getMockData, updateMockData } from '../state/mock-store'

const SUMMARY_VIEW = 'summary'

export const parsePostId = (rawId: string | undefined) => {
    const postId = Number(rawId)
    if (Number.isNaN(postId)) throw createMockApiError('BLOG_POST_NOT_FOUND')

    return postId
}

const matchesKeyword = (data: MockData, post: MockPost, keyword: string) => {
    const needle = keyword.toLowerCase()
    const tagNames = data.tags.filter((tag) => post.tagIds.includes(tag.tagId)).map((tag) => tag.tag.toLowerCase())

    return (
        post.title.toLowerCase().includes(needle) || post.description.toLowerCase().includes(needle) || tagNames.some((tag) => tag.includes(needle))
    )
}

const createListFilter = (data: MockData, query: PostListQueryInput, isAdmin: boolean, now: Date) => {
    const tagIds = [...new Set([...(query.tagIds ?? []), ...(query.tagId ? [query.tagId] : [])])]
    const keyword = query.keyword ?? ''

    return (post: MockPost) => {
        if (!isAdmin && !isPublicPost(post, now)) return false
        if (isAdmin && query.status && !matchesPostListStatus(post, query.status, data.drafts, now)) return false
        if (isAdmin && !query.status && query.isPublished !== undefined && post.isPublished !== query.isPublished) return false
        if (isAdmin && !query.status && query.isHide !== undefined && post.isHide !== query.isHide) return false
        if (query.isNotice !== undefined && post.isNotice !== query.isNotice) return false
        if (query.categoryId !== undefined && post.categoryId !== query.categoryId) return false
        if (tagIds.length > 0 && query.tagMatch === 'all' && !tagIds.every((tagId) => post.tagIds.includes(tagId))) return false
        if (tagIds.length > 0 && query.tagMatch === 'any' && !tagIds.some((tagId) => post.tagIds.includes(tagId))) return false

        return keyword === '' || matchesKeyword(data, post, keyword)
    }
}

const createListComparator = (data: MockData, status: PostListQueryInput['status'], isAdmin: boolean) => {
    if (isAdmin && status === 'draft') return (a: MockPost, b: MockPost) => b.updatedAt.getTime() - a.updatedAt.getTime() || b.postId - a.postId
    if (isAdmin && status === 'revising') {
        const savedAt = (post: MockPost) => findPostDraft(data, post.postId)?.savedAt.getTime() ?? 0
        return (a: MockPost, b: MockPost) => savedAt(b) - savedAt(a) || b.postId - a.postId
    }

    return comparePublishedDesc
}

const listPosts = ({ url, viewer }: MockRouteContext) => {
    const query = parseInput(postListQuerySchema, readQuery(url))
    const data = getMockData()
    const now = getMockNow()
    const isAdmin = isAdminViewer(viewer)
    const matched = data.posts.filter(createListFilter(data, query, isAdmin, now)).toSorted(createListComparator(data, query.status, isAdmin))
    const start = (query.page - 1) * query.limit
    const items = matched.slice(start, start + query.limit).map((post) => toPostListItem(post, { data, now, isAdmin }))

    return paginatedResult(query.view === SUMMARY_VIEW ? items.map(toPostSummary) : items, {
        page: query.page,
        limit: query.limit,
        total: matched.length,
    })
}

const getPostFeed = ({ url }: MockRouteContext) => {
    const { limit } = parseInput(postFeedQuerySchema, readQuery(url))
    const data = getMockData()
    const now = getMockNow()
    const posts = data.posts
        .filter((post) => isPublicPost(post, now))
        .toSorted(comparePublishedDesc)
        .slice(0, limit)
        .map((post) => toFeedPost(post, data))

    return successResult({ posts })
}

const getPostDetail = ({ params, viewer }: MockRouteContext) => {
    const data = getMockData()
    const now = getMockNow()
    const isAdmin = isAdminViewer(viewer)
    const post = findPostOrThrow(data, parsePostId(params.id))
    const isPublic = isPublicPost(post, now)
    if (!isAdmin && !isPublic) throw createMockApiError('BLOG_POST_NOT_FOUND')

    const detail = toPostDetail(post, { data, now, isAdmin })
    const adjacent = isPublic ? findAdjacentPosts(data, post, now) : { prev: null, next: null }
    if (isPublic)
        updateMockData((current) => ({
            ...current,
            posts: current.posts.map((item) => (item.postId === post.postId ? { ...item, views: item.views + 1 } : item)),
        }))

    return successResult({ post: detail, ...adjacent })
}

const getPostThumbnail = async ({ params }: MockRouteContext) => {
    const post = getMockData().posts.find((item) => item.postId === Number(params.id))
    if (!post || !isPublicPost(post, getMockNow())) {
        return Response.json({ success: false, error: { code: 'BLOG_POST_NOT_FOUND', message: '게시글을 찾을 수 없습니다' } }, { status: 404 })
    }

    return new Response(await renderPostThumbnail(post.title), { headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=3600' } })
}

const runPostWrite = async <Result>({ viewer }: MockRouteContext, write: (data: MockData, now: Date) => { data: MockData; result: Result }) => {
    requireAdminUser(viewer)
    const { data, result } = write(getMockData(), truncateToSecond(getMockNow()))
    updateMockData(() => data)

    return successResult(result)
}

const listContract = (url: URL) =>
    url.searchParams.get('view') === SUMMARY_VIEW
        ? [rootBody('postListApiSchema')]
        : [rootBody('postListApiSchema'), rootDataItems('postListItemFullSchema')]

export const POST_ROUTES = [
    jsonRoute('GET', '/api/blog/posts', listContract, listPosts),
    jsonRoute('GET', '/api/blog/posts/feed', [rootBody('postFeedApiSchema')], getPostFeed),
    jsonRoute('GET', '/api/blog/posts/:id', [rootBody('postDetailApiSchema')], getPostDetail),
    rawRoute('GET', '/api/blog/posts/:id/thumbnail', getPostThumbnail),
    jsonRoute('POST', '/api/blog/posts', [rootBody('postMutationApiSchema')], async (context) => {
        const input = parseInput(postCreateSchema, await readJsonBody(context.request))
        return runPostWrite(context, (data, now) => createPost(data, input, now))
    }),
    jsonRoute('PUT', '/api/blog/posts/:id', [rootBody('postMutationApiSchema')], async (context) => {
        const input = parseInput(postUpdateSchema, await readJsonBody(context.request))
        return runPostWrite(context, (data, now) => updatePost(data, parsePostId(context.params.id), input, now))
    }),
    jsonRoute('PUT', '/api/blog/posts/:id/draft', [rootBody('postDraftSaveApiSchema')], async (context) => {
        const input = parseInput(postDraftSaveSchema, await readJsonBody(context.request))
        return runPostWrite(context, (data, now) => savePostDraft(data, parsePostId(context.params.id), input, now))
    }),
    jsonRoute('DELETE', '/api/blog/posts/:id/draft', [rootBody('postDraftDiscardApiSchema')], (context) =>
        runPostWrite(context, (data) => discardPostDraft(data, parsePostId(context.params.id))),
    ),
    jsonRoute('POST', '/api/blog/posts/:id/publish', [rootBody('postPublishApiSchema')], async (context) => {
        const input = parseInput(postPublishSchema, await readJsonBody(context.request))
        return runPostWrite(context, (data, now) => publishPost(data, parsePostId(context.params.id), input, now))
    }),
    jsonRoute('POST', '/api/blog/posts/:id/unpublish', [rootBody('postUnpublishApiSchema')], async (context) => {
        const input = parseInput(postUnpublishSchema, await readJsonBody(context.request))
        return runPostWrite(context, (data, now) => unpublishPost(data, parsePostId(context.params.id), input, now))
    }),
]
