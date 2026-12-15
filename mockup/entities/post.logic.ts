import { COMMENT_FIXTURES } from '@entities/comment.fixture'
import type { Paginated } from '@entities/api.type'
import { POST_FIXTURES } from '@entities/post.fixture'
import { countReadingMinutes, createExcerpt } from '@entities/post-summary.util'
import type { AdjacentPost, PostDetailResponse, PostListItem, PostListRequest, PostRecord } from '@entities/post.type'
import type { MockState, MockViewer } from '@lib/mock/variant.constant'

const DEFAULT_LIST_LIMIT = 20
const MAX_LIST_LIMIT = 100
const MAX_TAG_FILTER_COUNT = 10

const compareNewestFirst = (a: Pick<PostRecord, 'createdAt' | 'postId'>, b: Pick<PostRecord, 'createdAt' | 'postId'>) =>
    b.createdAt.localeCompare(a.createdAt) || b.postId - a.postId

export const isPublicPost = (post: PostRecord) => post.isPublished && !post.isHide

export const PUBLIC_POST_FIXTURES = POST_FIXTURES.filter(isPublicPost)

const countComments = (postId: number) => COMMENT_FIXTURES.filter((comment) => comment.postId === postId).length

const hasTag = (post: PostRecord, tagId: number) => post.tags.some((tag) => tag.tagId === tagId)

const matchesKeyword = (post: PostRecord, keyword: string) => {
    const needle = keyword.toLowerCase()

    return (
        post.title.toLowerCase().includes(needle) ||
        post.description.toLowerCase().includes(needle) ||
        post.tags.some((tag) => tag.tag.toLowerCase().includes(needle))
    )
}

const createListMatcher = (request: PostListRequest, viewer: MockViewer) => {
    const isAdmin = viewer === 'admin'
    const isPublished = isAdmin ? request.isPublished : true
    const isHide = isAdmin ? request.isHide : false
    const keyword = request.keyword?.trim() ?? ''
    const tagIds = [...new Set(request.tagIds ?? [])].slice(0, MAX_TAG_FILTER_COUNT)
    const tagMatch = request.tagMatch ?? 'any'

    return (post: PostRecord) => {
        if (isPublished !== undefined && post.isPublished !== isPublished) return false
        if (isHide !== undefined && post.isHide !== isHide) return false
        if (request.isNotice !== undefined && post.isNotice !== request.isNotice) return false
        if (request.categoryId !== undefined && post.categoryId !== request.categoryId) return false
        if (request.tagId !== undefined && !hasTag(post, request.tagId)) return false
        if (tagIds.length > 0 && tagMatch === 'all' && !tagIds.every((tagId) => hasTag(post, tagId))) return false
        if (tagIds.length > 0 && tagMatch === 'any' && !tagIds.some((tagId) => hasTag(post, tagId))) return false
        if (keyword !== '' && !matchesKeyword(post, keyword)) return false

        return true
    }
}

const toListItem = (post: PostRecord, view: PostListRequest['view']) => {
    const { description, ...rest } = post
    const item: PostListItem & Partial<Pick<PostRecord, 'description'>> = {
        ...rest,
        excerpt: createExcerpt(description),
        readingMinutes: countReadingMinutes(description),
        commentCount: countComments(post.postId),
    }

    if (view === 'summary') return item

    return { ...item, description }
}

export const queryPostList = (request: PostListRequest, viewer: MockViewer, state: MockState): Paginated<ReturnType<typeof toListItem>> => {
    const page = Math.max(1, request.page ?? 1)
    const limit = Math.min(MAX_LIST_LIMIT, Math.max(1, request.limit ?? DEFAULT_LIST_LIMIT))

    if (state === 'empty') return { data: [], pagination: { page, limit, total: 0, totalPages: 0 } }

    const matched = POST_FIXTURES.filter(createListMatcher(request, viewer)).toSorted(compareNewestFirst)
    const start = (page - 1) * limit

    return {
        data: matched.slice(start, start + limit).map((post) => toListItem(post, request.view)),
        pagination: { page, limit, total: matched.length, totalPages: Math.ceil(matched.length / limit) },
    }
}

const toAdjacent = (post: PostRecord | undefined): AdjacentPost | null =>
    post ? { postId: post.postId, title: post.title, categoryName: post.categoryName, createdAt: post.createdAt } : null

export const queryPostDetail = (id: number, viewer: MockViewer): PostDetailResponse | null => {
    const post = POST_FIXTURES.find((item) => item.postId === id)
    if (!post) return null
    if (viewer !== 'admin' && !isPublicPost(post)) return null

    const newestFirst = PUBLIC_POST_FIXTURES.toSorted(compareNewestFirst)
    const prev = newestFirst.find((item) => compareNewestFirst(item, post) > 0)
    const next = newestFirst.findLast((item) => compareNewestFirst(item, post) < 0)

    return {
        post: {
            ...post,
            excerpt: createExcerpt(post.description),
            readingMinutes: countReadingMinutes(post.description),
            commentCount: countComments(post.postId),
        },
        prev: toAdjacent(prev),
        next: toAdjacent(next),
    }
}
