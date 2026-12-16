import type { Metadata } from 'next'
import { ARTICLE_LIST_PAGE_BAR } from '@widgets/article-list/article-list-page.constant'
import { ArticleListView } from '@widgets/article-list/article-list-view'
import { loadArticleList } from '@widgets/article-list/load-article-list'

export const metadata: Metadata = { title: ARTICLE_LIST_PAGE_BAR.TITLE }

const ArticleListPage = async ({ searchParams }: PageProps<'/article'>) => <ArticleListView list={await loadArticleList(await searchParams)} />

export default ArticleListPage
