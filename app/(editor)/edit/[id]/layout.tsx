import { notFound } from 'next/navigation'
import { getPostEditorState } from '@entities/post-admin'
import { parseEditorPostId } from '@features/editor/parse-editor-post-id'
import { requireEditorAdmin } from '@widgets/editor/require-editor-admin'

const EditLayout = async ({ children, params }: LayoutProps<'/edit/[id]'>) => {
    const postId = parseEditorPostId((await params).id)
    if (postId === null) notFound()
    await requireEditorAdmin()
    if (!(await getPostEditorState(postId))) notFound()

    return children
}

export default EditLayout
