import type { IsoDateString } from '@entities/api.type'

export type PostTagRef = { tagId: number; tag: string }

export type PostRecord = {
    postId: number
    categoryId: number
    categoryName: string | null
    title: string
    description: string
    createdAt: IsoDateString
    updatedAt: IsoDateString
    views: number
    isPublished: boolean
    isHide: boolean
    isNotice: boolean
    isComment: boolean
    tags: PostTagRef[]
}

export type PostSummaryApi01 = { excerpt: string; readingMinutes: number }
export type PostCommentCountApi08 = { commentCount: number }
export type PostPublishedAtApi10 = { publishedAt: IsoDateString | null }

export type PostListItem = Omit<PostRecord, 'description'> & PostSummaryApi01 & Partial<PostCommentCountApi08 & PostPublishedAtApi10>

export type PostDetail = PostRecord & PostSummaryApi01 & Partial<PostCommentCountApi08 & PostPublishedAtApi10>

export type AdjacentPost = Pick<PostRecord, 'postId' | 'title' | 'categoryName' | 'createdAt'>
export type PostAdjacentApi05 = { prev: AdjacentPost | null; next: AdjacentPost | null }

export type PostDetailResponse = { post: PostDetail } & PostAdjacentApi05

export type PostListQuery = {
    page?: number
    limit?: number
    keyword?: string
    categoryId?: number
    tagId?: number
    isPublished?: boolean
    isHide?: boolean
    isNotice?: boolean
}

export type PostListQueryApi01 = { view?: 'full' | 'summary' }
export type PostListQueryApi03 = { tagIds?: number[]; tagMatch?: 'any' | 'all' }

export type PostListRequest = PostListQuery & PostListQueryApi01 & PostListQueryApi03

export type PostFlags = { isNotice: boolean; isHide: boolean; isComment: boolean }

export type PostCreateBody = {
    title: string
    description: string
    categoryId: number
    tagIds: number[]
    isPublished: boolean
}

export type PostCreateFlagsApi06 = Partial<PostFlags>
export type PostCreateRequest = PostCreateBody & PostCreateFlagsApi06
export type PostUpdateRequest = Partial<PostCreateBody & PostFlags>
