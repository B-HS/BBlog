import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { getPost } from '@entities/post.mock'

type EditLayoutProps = { children: ReactNode; params: Promise<{ id: string }> }

const EditLayout = async ({ children, params }: EditLayoutProps) => {
    const { id } = await params

    if (!(await getPost(id))) notFound()

    return children
}

export default EditLayout
