import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getCategoryList } from '@entities/category'
import { getPostEditorState } from '@entities/post-admin'
import { getAdminTagList } from '@entities/tag'
import { createEditorSnapshot } from '@features/editor/create-editor-snapshot'
import { parseEditorPostId } from '@features/editor/parse-editor-post-id'
import { EditorWorkspace } from '@widgets/editor/editor-workspace'
import { requireEditorAdmin } from '@widgets/editor/require-editor-admin'

export const metadata: Metadata = { title: '글 수정', robots: { index: false, follow: false } }

const EditPage = async ({ params }: PageProps<'/edit/[id]'>) => {
    const postId = parseEditorPostId((await params).id)
    if (postId === null) notFound()
    await requireEditorAdmin()

    const [editorState, categories, tags] = await Promise.all([getPostEditorState(postId), getCategoryList(), getAdminTagList()])
    if (!editorState) notFound()

    return <EditorWorkspace snapshot={createEditorSnapshot(editorState)} categories={categories} tags={tags} previewNow={new Date().toISOString()} />
}

export default EditPage
