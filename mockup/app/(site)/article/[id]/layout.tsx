import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { getPost } from '@entities/post.mock'

type ArticleDetailLayoutProps = { children: ReactNode; params: Promise<{ id: string }> }

const ArticleDetailLayout = async ({ children, params }: ArticleDetailLayoutProps) => {
    const { id } = await params

    if (!(await getPost(id))) notFound()

    return children
}

export default ArticleDetailLayout
