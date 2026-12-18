import type { PostListStatus } from '@entities/post.schema'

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

export const ARTICLE_LIST_PAGE_MAX = 1000

export const ARTICLE_LIST_STATUSES = ['all', 'public', 'scheduled', 'draft', 'revising', 'hidden'] as const

export type ArticleListStatus = (typeof ARTICLE_LIST_STATUSES)[number]

export const ARTICLE_UNFILTERED_STATUS = 'public' satisfies ArticleListStatus

export const ARTICLE_STATUS_TO_API = {
    all: 'all',
    public: 'published',
    scheduled: 'scheduled',
    draft: 'draft',
    revising: 'revising',
    hidden: 'hidden',
} as const satisfies Record<ArticleListStatus, PostListStatus>

export const ARTICLE_STATUS_LABEL = {
    all: '전체',
    public: '공개',
    scheduled: '예약',
    draft: '초안',
    revising: '작업본',
    hidden: '숨김',
} as const satisfies Record<ArticleListStatus, string>

export const ARTICLE_TAG_MATCH = 'all'
export const ARTICLE_TAG_FILTER_MAX = 10
export const ARTICLE_KEYWORD_MAX_LENGTH = 100
export const ARTICLE_SEARCH_PLACEHOLDER = '제목·내용·태그 검색'
export const ARTICLE_NOTICE_PARAM_VALUE = 'true'
