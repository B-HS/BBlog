import type { PostListRequest } from '@entities/post.type'

export const ARTICLE_LIST_PATH = '/article'

export const ARTICLE_LIST_PARAM = {
    CATEGORY: 'categoryId',
    TAGS: 'tagIds',
    LEGACY_TAG: 'tagId',
    KEYWORD: 'keyword',
    NOTICE: 'notice',
    STATUS: 'status',
    PAGE: 'page',
} as const

export const ARTICLE_LIST_PAGE_SIZE = 24

export const ARTICLE_LIST_STATUSES = ['public', 'draft', 'hidden'] as const

export type ArticleListStatus = (typeof ARTICLE_LIST_STATUSES)[number]

export const ARTICLE_STATUS_FILTER = {
    public: { isPublished: true, isHide: false },
    draft: { isPublished: false },
    hidden: { isHide: true },
} as const satisfies Record<ArticleListStatus, Pick<PostListRequest, 'isPublished' | 'isHide'>>

export const ARTICLE_STATUS_LABEL = {
    public: '공개',
    draft: '초안',
    hidden: '숨김',
} as const satisfies Record<ArticleListStatus, string>

export const ARTICLE_TAG_MATCH = 'all'
export const ARTICLE_TAG_FILTER_MAX = 10
export const ARTICLE_KEYWORD_MAX_LENGTH = 100
export const ARTICLE_SEARCH_PLACEHOLDER = '제목·내용·태그 검색'
export const ARTICLE_NOTICE_PARAM_VALUE = 'true'
