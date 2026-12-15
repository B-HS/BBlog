import type { Metadata } from 'next'
import { getCategoryList } from '@entities/category.mock'
import { getTagList } from '@entities/tag.mock'
import { parseArticleListQuery } from '@features/article-list/parse-article-list-query'
import { getMockVariant } from '@lib/mock/variant'
import { ARTICLE_LIST_PAGE_BAR } from '@widgets/article-list/article-list-page.constant'
import { ArticleListSkeleton } from '@widgets/article-list/article-list-skeleton'
import { ArticleListView } from '@widgets/article-list/article-list-view'
import { SitePageFrame } from '@widgets/article-list/site-page-frame'
import { PageBar } from '@widgets/page-bar/page-bar'
import { RouteErrorPanel } from '@widgets/state/route-error-panel'

const TITLE_SEPARATOR = ' · '

export const generateMetadata = async ({ searchParams }: PageProps<'/article'>): Promise<Metadata> => {
    const [categories, tags, params, variant] = await Promise.all([getCategoryList(), getTagList(), searchParams, getMockVariant()])
    const query = parseArticleListQuery(params, {
        isAdmin: variant.viewer === 'admin',
        categoryIds: categories.map((category) => category.categoryId),
        tagIds: tags.map((tag) => tag.tagId),
    })
    const conditionLabels = [
        categories.find((category) => category.categoryId === query.categoryId)?.category,
        ...tags.filter((tag) => query.tagIds.includes(tag.tagId)).map((tag) => `#${tag.tag}`),
        query.keyword ? `"${query.keyword}"` : undefined,
        query.isNoticeOnly ? '공지' : undefined,
    ].filter((label) => label !== undefined)

    return { title: [ARTICLE_LIST_PAGE_BAR.TITLE, ...conditionLabels].join(TITLE_SEPARATOR) }
}

const ArticleListPage = async ({ searchParams }: PageProps<'/article'>) => {
    const { viewer, state } = await getMockVariant()

    if (state === 'loading') return <ArticleListSkeleton />

    if (state === 'error') {
        return (
            <SitePageFrame>
                <PageBar eyebrow={ARTICLE_LIST_PAGE_BAR.EYEBROW} title={ARTICLE_LIST_PAGE_BAR.TITLE} />
                <RouteErrorPanel />
            </SitePageFrame>
        )
    }

    return <ArticleListView searchParams={await searchParams} isAdmin={viewer === 'admin'} />
}

export default ArticleListPage
