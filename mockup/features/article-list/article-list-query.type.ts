import type { ArticleListStatus } from '@features/article-list/article-list.constant'

export type ArticleListQuery = {
    categoryId?: number
    tagIds: number[]
    keyword?: string
    isNoticeOnly: boolean
    status?: ArticleListStatus
    page: number
}

export type ArticleFilterOption = { id: number; label: string; count: number }
