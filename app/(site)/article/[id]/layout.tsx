import { notFound } from 'next/navigation'
import { getPostDetail } from '@entities/post'
import { parsePostId } from '@features/post-detail/parse-post-id'

export const revalidate = 300
export const dynamic = 'error'
export const generateStaticParams = () => []

const ArticleDetailLayout = async ({ children, params }: LayoutProps<'/article/[id]'>) => {
    const postId = parsePostId((await params).id)
    if (postId === null) notFound()
    if (!(await getPostDetail(postId))) notFound()

    return children
}

export default ArticleDetailLayout
