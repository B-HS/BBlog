import type { PostListQuery } from '@entities/post.schema'
import { ARTICLE_LIST_PAGE_SIZE, ARTICLE_NOTICE_PARAM_VALUE, ARTICLE_TAG_MATCH } from '@features/article-list/article-list.constant'
import type { ArticleListQuery } from '@features/article-list/article-list-query.type'

export const toPostListQuery = (query: ArticleListQuery) =>
    ({
        page: query.page,
        limit: ARTICLE_LIST_PAGE_SIZE,
        categoryId: query.categoryId,
        tagIds: query.tagIds.length > 0 ? query.tagIds.join(',') : undefined,
        tagMatch: query.tagIds.length > 0 ? ARTICLE_TAG_MATCH : undefined,
        keyword: query.keyword,
        isNotice: query.isNoticeOnly ? ARTICLE_NOTICE_PARAM_VALUE : undefined,
    }) satisfies PostListQuery
