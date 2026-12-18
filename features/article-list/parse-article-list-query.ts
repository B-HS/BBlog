import {
    ARTICLE_KEYWORD_MAX_LENGTH,
    ARTICLE_LIST_PAGE_MAX,
    ARTICLE_LIST_PARAM,
    ARTICLE_LIST_STATUSES,
    ARTICLE_NOTICE_PARAM_VALUE,
    ARTICLE_TAG_FILTER_MAX,
} from '@features/article-list/article-list.constant'
import type { ArticleListQuery } from '@features/article-list/article-list-query.type'

type RawSearchParams = Record<string, string | string[] | undefined>

type ParseContext = {
    categoryIds: readonly number[]
    tagIds: readonly number[]
}

const readFirst = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)

const toPositiveInteger = (value: string | undefined) => {
    const parsed = Number(value)

    return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined
}

const parseTagIds = (raw: string, knownTagIds: readonly number[]) => {
    const tagIds = raw.split(',').flatMap((part) => {
        const tagId = toPositiveInteger(part.trim())

        return tagId !== undefined && knownTagIds.includes(tagId) ? [tagId] : []
    })

    return [...new Set(tagIds)].slice(0, ARTICLE_TAG_FILTER_MAX)
}

export const parseArticleListQuery = (params: RawSearchParams, context: ParseContext): ArticleListQuery => {
    const categoryId = toPositiveInteger(readFirst(params[ARTICLE_LIST_PARAM.CATEGORY]))
    const rawTagIds = readFirst(params[ARTICLE_LIST_PARAM.TAGS]) ?? readFirst(params[ARTICLE_LIST_PARAM.LEGACY_TAG]) ?? ''
    const keyword = readFirst(params[ARTICLE_LIST_PARAM.KEYWORD])?.trim().slice(0, ARTICLE_KEYWORD_MAX_LENGTH)
    const rawStatus = readFirst(params[ARTICLE_LIST_PARAM.STATUS])

    return {
        categoryId: categoryId !== undefined && context.categoryIds.includes(categoryId) ? categoryId : undefined,
        tagIds: parseTagIds(rawTagIds, context.tagIds),
        keyword: keyword ? keyword : undefined,
        isNoticeOnly: readFirst(params[ARTICLE_LIST_PARAM.NOTICE]) === ARTICLE_NOTICE_PARAM_VALUE,
        status: ARTICLE_LIST_STATUSES.find((status) => status === rawStatus),
        page: Math.min(toPositiveInteger(readFirst(params[ARTICLE_LIST_PARAM.PAGE])) ?? 1, ARTICLE_LIST_PAGE_MAX),
    }
}
