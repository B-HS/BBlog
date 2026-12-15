import { notFound } from 'next/navigation'
import { getPost } from '@entities/post.mock'
import { getMockVariant } from '@lib/mock/variant'
import { PostDetailView } from '@widgets/post-detail/post-detail'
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

    if (state === 'loading') return <PostDetailSkeleton />
    if (state === 'error') {
        return (
            <>
                <PostDetailPageBar />
                <RouteErrorPanel headingTag='h1' title='글을 불러오지 못했습니다' />
            </>
        )
    }

    const detail = await getPost(id)
    if (!detail) notFound()

    return <PostDetailView detail={detail} viewer={viewer} blockState={block} />
}

export default ArticleDetailPage
