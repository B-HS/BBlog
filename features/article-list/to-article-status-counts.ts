import type { AdminPostCounts } from '@entities/post-admin.schema'
import type { ArticleListStatus } from '@features/article-list/article-list.constant'

export const toArticleStatusCounts = (counts: AdminPostCounts) =>
    ({
        all: counts.published + counts.scheduled + counts.draft + counts.hidden,
        public: counts.published,
        scheduled: counts.scheduled,
        draft: counts.draft,
        revising: counts.revising,
        hidden: counts.hidden,
    }) satisfies Record<ArticleListStatus, number>
