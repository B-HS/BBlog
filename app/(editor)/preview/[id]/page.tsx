import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getCategoryList } from '@entities/category'
import { getPostEditorState } from '@entities/post-admin'
import { getAdminTagList } from '@entities/tag'
import { parsePostId } from '@features/post-detail/parse-post-id'
import { ApiError } from '@lib/api/api-error'
import { HTTP_STATUS } from '@lib/api/http-status.constant'
import { getServerSession } from '@lib/auth/session'
import { POST_PREVIEW_PAGE_ID } from '@widgets/post-detail/post-detail-layout.constant'
import { PostPreviewView } from '@widgets/post-detail/post-preview'

export const metadata: Metadata = { title: '미리보기', robots: { index: false, follow: false } }

const DENIED_STATUSES = new Set<number>([HTTP_STATUS.UNAUTHORIZED, HTTP_STATUS.FORBIDDEN])

const loadEditorState = async (postId: number) => {
    try {
        return await getPostEditorState(postId)
    } catch (error) {
        if (error instanceof ApiError && DENIED_STATUSES.has(error.status)) return null
        throw error
    }
}

const PostPreviewPage = async ({ params }: PageProps<'/preview/[id]'>) => {
    const session = await getServerSession()
    if (session?.user.role !== 'admin') notFound()

    const postId = parsePostId((await params).id)
    if (postId === null) notFound()

    const [editor, categories, tags] = await Promise.all([loadEditorState(postId), getCategoryList(), getAdminTagList()])
    if (!editor) notFound()

    return (
        <div data-slot='site-main' data-page={POST_PREVIEW_PAGE_ID} className='flex flex-1 flex-col overflow-y-clip'>
            <div data-slot='site-main-frame' className='-mb-px flex flex-1 flex-col'>
                <PostPreviewView editor={editor} categories={categories} tags={tags} />
            </div>
        </div>
    )
}

export default PostPreviewPage
