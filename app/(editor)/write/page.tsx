import type { Metadata } from 'next'
import { getCategoryList } from '@entities/category'
import { getAdminTagList } from '@entities/tag'
import { createEditorSnapshot } from '@features/editor/create-editor-snapshot'
import { EditorWorkspace } from '@widgets/editor/editor-workspace'

export const metadata: Metadata = { title: '새 글', robots: { index: false, follow: false } }

const WritePage = async () => {
    const [categories, tags] = await Promise.all([getCategoryList(), getAdminTagList()])

    return <EditorWorkspace snapshot={createEditorSnapshot(null)} categories={categories} tags={tags} previewNow={new Date().toISOString()} />
}

export default WritePage
