import { ARTICLE_LIST_PARAM, ARTICLE_LIST_PATH, ARTICLE_NOTICE_PARAM_VALUE } from '@features/article-list/article-list.constant'
import type { ArticleListQuery } from '@features/article-list/article-list-query.type'

const ENCODED_COMMA = /%2C/g

export const buildArticleListHref = (query: ArticleListQuery) => {
    const entries = [
        [ARTICLE_LIST_PARAM.CATEGORY, query.categoryId === undefined ? undefined : String(query.categoryId)],
        [ARTICLE_LIST_PARAM.TAGS, query.tagIds.length > 0 ? query.tagIds.join(',') : undefined],
        [ARTICLE_LIST_PARAM.KEYWORD, query.keyword],
        [ARTICLE_LIST_PARAM.NOTICE, query.isNoticeOnly ? ARTICLE_NOTICE_PARAM_VALUE : undefined],
        [ARTICLE_LIST_PARAM.STATUS, query.status],
        [ARTICLE_LIST_PARAM.PAGE, query.page > 1 ? String(query.page) : undefined],
    ] as const
    const search = entries
        .flatMap(([key, value]) => (value === undefined ? [] : [`${key}=${encodeURIComponent(value).replace(ENCODED_COMMA, ',')}`]))
        .join('&')

    return search ? `${ARTICLE_LIST_PATH}?${search}` : ARTICLE_LIST_PATH
}
