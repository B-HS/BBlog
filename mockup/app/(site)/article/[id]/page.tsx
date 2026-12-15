import { notFound } from 'next/navigation'
import { getPost } from '@entities/post.mock'
import { SiteMain } from '@lib/layout/site-main'
import { getMockVariant } from '@lib/mock/variant'
import { PostDetailView } from '@widgets/post-detail/post-detail'
import { POST_DETAIL_PAGE_ID } from '@widgets/post-detail/post-detail-layout.constant'
import { PostDetailPageBar } from '@widgets/post-detail/post-detail-page-bar'
import { PostDetailSkeleton } from '@widgets/post-detail/post-detail-skeleton'
import { RouteErrorPanel } from '@widgets/state/route-error-panel'

type ArticleDetailPageProps = { params: Promise<{ id: string }> }

export const generateMetadata = async ({ params }: ArticleDetailPageProps) => {
    const { id } = await params
    const detail = await getPost(id)

    return { title: detail?.post.title ?? '글' }
}

const ArticleDetailPage = async ({ params }: ArticleDetailPageProps) => {
    const { id } = await params
    const { viewer, state, block } = await getMockVariant()

    if (state === 'loading') {
        return (
            <SiteMain data-page={POST_DETAIL_PAGE_ID}>
                <PostDetailSkeleton />
            </SiteMain>
        )
    }
    if (state === 'error') {
        return (
            <SiteMain data-page={POST_DETAIL_PAGE_ID}>
                <PostDetailPageBar />
                <RouteErrorPanel headingTag='h1' title='글을 불러오지 못했습니다' />
            </SiteMain>
        )
    }

    const detail = await getPost(id)
    if (!detail) notFound()

    return (
        <SiteMain data-page={POST_DETAIL_PAGE_ID}>
            <PostDetailView detail={detail} viewer={viewer} blockState={block} />
        </SiteMain>
    )
}

export default ArticleDetailPage
