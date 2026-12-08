import { getCategoryList } from '@entities/category'
import { getPostList, GetPostListParams } from '@entities/post'
import { getTagList } from '@entities/tag'
import { PageBar } from '@features/common/page-bar'
import { Button } from '@sharpening/shadcn/components/button'
import { Empty } from '@sharpening/shadcn/components/empty'
import { GoToTopRail } from '@sharpening/shadcn/components/go-to-top'
import { ArticleFilter } from '@widgets/post/article-filter'
import { ArticlePaginator } from '@widgets/post/article-paginator'
import { PostList } from '@widgets/post/post-list'
import { XIcon } from 'lucide-react'
import { Metadata } from 'next'
import Link from 'next/link'
import { FC } from 'react'

type ArticleListPageProps = {
    searchParams: Promise<GetPostListParams>
}

const DEFAULT_LIMIT = 12

export const generateMetadata = async ({ searchParams }: ArticleListPageProps): Promise<Metadata> => {
    const params = await searchParams
    const [categoryList, tagList] = await Promise.all([getCategoryList(), getTagList()])
    const titleStack = []
    if (params.categoryId) titleStack.push(categoryList.find((category) => category.categoryId == params.categoryId)?.category ?? 'All')
    if (params.tagId) titleStack.push(tagList.find((tag) => tag.tagId == params.tagId)?.tag ?? 'All')
    if (params.keyword) titleStack.push(params.keyword)
    return {
        title: `Articles - ${titleStack.length > 0 ? titleStack.filter(Boolean).join(' & ') : 'All'}`,
    }
}

export const ArticleListPage: FC<ArticleListPageProps> = async ({ searchParams }) => {
    const [categoryList, tagList, params] = await Promise.all([getCategoryList(), getTagList(), await searchParams])
    const { data, total } = await getPostList({ ...params, limit: params.limit ?? DEFAULT_LIMIT })
    const currentPage = Math.floor((params.offset || 0) / DEFAULT_LIMIT) + 1
    const totalPages = Math.ceil(total / DEFAULT_LIMIT)

    const titleStack = []
    if (params.categoryId) titleStack.push(categoryList.find((category) => category.categoryId == params.categoryId)?.category ?? 'All')
    if (params.tagId) titleStack.push(tagList.find((tag) => tag.tagId == params.tagId)?.tag ?? 'All')
    if (params.keyword) titleStack.push(params.keyword)
    const filterSummary = titleStack.filter(Boolean).join(' & ')
    const hasFilter = titleStack.length > 0

    return (
        <div className='flex min-h-0 flex-1 flex-col'>
            <PageBar label='ARTICLES' title={hasFilter ? filterSummary : 'Articles'}>
                {hasFilter && (
                    <Button asChild variant='ghost' size='bar-sm' className='text-muted-foreground hover:text-foreground'>
                        <Link href='/article' aria-label='검색조건 초기화'>
                            <XIcon />
                            <span className='hidden sm:inline'>검색조건 초기화</span>
                        </Link>
                    </Button>
                )}
            </PageBar>
            <section className='flex flex-col bg-card'>
                <h2 className='sr-only'>아티클 목록</h2>
                <ArticleFilter categoryList={categoryList} />
                {data.length === 0 && hasFilter ? (
                    <Empty
                        title='조건에 맞는 글이 없습니다'
                        description='카테고리 · 태그 · 검색어를 초기화하면 전체 글이 표시됩니다.'
                        action={
                            <Button asChild variant='outline' size='sm'>
                                <Link href='/article'>검색조건 초기화</Link>
                            </Button>
                        }
                    />
                ) : (
                    <PostList posts={data} />
                )}
                <ArticlePaginator currentPage={currentPage} totalPages={totalPages} total={total} />
            </section>
            <GoToTopRail />
        </div>
    )
}

export default ArticleListPage
