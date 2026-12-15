import type { PostListRequest } from '@entities/post.type'
import { ARTICLE_STATUS_FILTER, ARTICLE_TAG_MATCH } from '@features/article-list/article-list.constant'
import type { ArticleListQuery } from '@features/article-list/article-list-query.type'
import { PAGE_SIZE } from '@lib/constants'

export const toPostListRequest = (query: ArticleListQuery): PostListRequest => ({
    page: query.page,
    limit: PAGE_SIZE,
    view: 'summary',
    categoryId: query.categoryId,
    tagIds: query.tagIds.length > 0 ? query.tagIds : undefined,
    tagMatch: ARTICLE_TAG_MATCH,
    keyword: query.keyword,
    isNotice: query.isNoticeOnly ? true : undefined,
    ...(query.status ? ARTICLE_STATUS_FILTER[query.status] : {}),
})
