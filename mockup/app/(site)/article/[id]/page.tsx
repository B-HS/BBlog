import { RoutePlaceholder } from '@widgets/route-placeholder/route-placeholder'

type ArticleDetailPageProps = { params: Promise<{ id: string }> }

const ArticleDetailPage = async ({ params }: ArticleDetailPageProps) => {
    const { id } = await params

    return <RoutePlaceholder title={`글 상세 #${id}`} />
}

export default ArticleDetailPage
