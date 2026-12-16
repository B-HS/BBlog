import type { ArticleListStatus } from '@features/article-list/article-list.constant'
import { buildArticleListHref } from '@features/article-list/build-article-list-href'

export const buildArticleListResetHref = (status?: ArticleListStatus) => buildArticleListHref({ tagIds: [], isNoticeOnly: false, status, page: 1 })
