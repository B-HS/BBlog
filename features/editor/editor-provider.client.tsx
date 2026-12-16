'use client'

import { useRef, useState, type FC, type PropsWithChildren } from 'react'
import { FormProvider } from 'react-hook-form'
import type { CategoryItem } from '@entities/category.schema'
import type { TagItem } from '@entities/tag.schema'
import type { BodyEditorHandle, EditorMode, EditorSession, EditorSnapshot } from '@features/editor/editor.type'
import { EDITOR_HANDOFF_STORE } from '@features/editor/editor-handoff-store'
import { EditorSessionContext } from '@features/editor/editor-session-context'
import { useEditorController } from '@features/editor/use-editor-controller'
import { useEditorForm } from '@features/editor/use-editor-form'
import { useEditorImages } from '@features/editor/use-editor-images'
import { useEditorTaxonomy } from '@features/editor/use-editor-taxonomy'

type EditorProviderProps = PropsWithChildren<{
    snapshot: EditorSnapshot
    categories: readonly CategoryItem[]
    tags: readonly TagItem[]
    previewNow: string
}>

export const EditorProvider: FC<EditorProviderProps> = ({ snapshot, categories, tags, previewNow, children }) => {
    const bodyEditorRef = useRef<BodyEditorHandle | null>(null)

    const [initialSnapshot] = useState(snapshot)
    const [mode] = useState<EditorMode>(() => (snapshot.saved.postId === null ? 'create' : 'edit'))
    const [handoff] = useState(() => (snapshot.saved.postId === null ? null : EDITOR_HANDOFF_STORE.peek(snapshot.saved.postId, Date.now())))

    const form = useEditorForm(handoff?.values ?? initialSnapshot.values)
    const controller = useEditorController({ form, mode, initialSnapshot, handoff })
    const taxonomy = useEditorTaxonomy({
        categories,
        tags,
        categoryRef: initialSnapshot.categoryRef,
        tagRefs: initialSnapshot.tagRefs,
        onBeforeRevalidate: controller.writeHandoff,
    })
    const images = useEditorImages()

    const session: EditorSession = {
        ...controller,
        ...taxonomy,
        ...images,
        mode,
        commentCount: initialSnapshot.commentCount,
        previewNow,
        bodyEditorRef,
    }

    return (
        <FormProvider {...form}>
            <EditorSessionContext value={session}>{children}</EditorSessionContext>
        </FormProvider>
    )
}
