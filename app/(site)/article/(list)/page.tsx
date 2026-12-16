import { buildArticleListHref } from '@features/article-list/build-article-list-href'
import { buildArticleListMetadata } from '@lib/seo/article-list-metadata'
import { buildArticleListJsonLd } from '@lib/seo/json-ld/article-list-json-ld'
import { JsonLdScript } from '@lib/seo/json-ld-script'
import { ArticleListView } from '@widgets/article-list/article-list-view'
import { loadArticleList } from '@widgets/article-list/load-article-list'

const toArticleListSeoSource = (list: Awaited<ReturnType<typeof loadArticleList>>) => ({
    ...list,
    canonicalPath: buildArticleListHref({ ...list.query, status: undefined }),
})

export const generateMetadata = async ({ searchParams }: PageProps<'/article'>) =>
    buildArticleListMetadata(toArticleListSeoSource(await loadArticleList(await searchParams)))

const ArticleListPage = async ({ searchParams }: PageProps<'/article'>) => {
    const list = await loadArticleList(await searchParams)

    return (
        <>
            <JsonLdScript graph={buildArticleListJsonLd(toArticleListSeoSource(list))} />
            <ArticleListView list={list} />
        </>
    )
}

export default ArticleListPage
