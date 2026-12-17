import { notFound } from 'next/navigation'
import { getCommentList } from '@entities/comment'
import { getPostDetail } from '@entities/post'
import { getSiteSettings } from '@entities/site-settings'
import { parsePostId } from '@features/post-detail/parse-post-id'
import { SiteMain } from '@lib/layout/site-main'
import { buildArticleMetadata } from '@lib/seo/article-metadata'
import { buildArticleJsonLd } from '@lib/seo/json-ld/article-json-ld'
import { JsonLdScript } from '@lib/seo/json-ld-script'
import { PostDetailView } from '@widgets/post-detail/post-detail'
import { POST_DETAIL_PAGE_ID } from '@widgets/post-detail/post-detail-layout.constant'

export const revalidate = 300
export const dynamic = 'error'

const loadPostDetail = async (params: PageProps<'/article/[id]'>['params']) => {
    const postId = parsePostId((await params).id)
    if (postId === null) notFound()

    const [detail, comments] = await Promise.all([getPostDetail(postId), getCommentList(postId)])
    if (!detail) notFound()

    return { detail, comments }
}

export const generateMetadata = async ({ params }: PageProps<'/article/[id]'>) => {
    const { detail } = await loadPostDetail(params)

    return buildArticleMetadata(detail)
}

const ArticleDetailPage = async ({ params }: PageProps<'/article/[id]'>) => {
    const [{ detail, comments }, siteSettings] = await Promise.all([loadPostDetail(params), getSiteSettings()])

    return (
        <SiteMain data-page={POST_DETAIL_PAGE_ID}>
            <JsonLdScript graph={buildArticleJsonLd({ detail, comments, siteSource: siteSettings })} />
            <PostDetailView detail={detail} comments={comments} />
        </SiteMain>
    )
}

export default ArticleDetailPage
