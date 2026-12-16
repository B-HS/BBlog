import { useState } from 'react'
import { toast } from 'sonner'
import { createCategoryAction } from '@entities/category.action'
import type { CategoryItem } from '@entities/category.schema'
import type { PostTagRef } from '@entities/post.schema'
import { createTagAction } from '@entities/tag.action'
import type { TagItem } from '@entities/tag.schema'
import { EDITOR_TOAST } from '@features/editor/editor.constant'
import type { EditorSnapshot } from '@features/editor/editor.type'
import { runEditorAction } from '@features/editor/run-editor-action'

type UseEditorTaxonomyProps = {
    categories: readonly CategoryItem[]
    tags: readonly TagItem[]
    categoryRef: EditorSnapshot['categoryRef']
    tagRefs: readonly PostTagRef[]
    onBeforeRevalidate: () => void
}

const EMPTY_POST_COUNT = 0

export const useEditorTaxonomy = ({ categories, tags, categoryRef, tagRefs, onBeforeRevalidate }: UseEditorTaxonomyProps) => {
    const [categoryOptions, setCategoryOptions] = useState<readonly CategoryItem[]>(() =>
        categoryRef && !categories.some((category) => category.categoryId === categoryRef.categoryId)
            ? [...categories, { ...categoryRef, isHide: false, postCount: EMPTY_POST_COUNT }]
            : categories,
    )
    const [tagOptions, setTagOptions] = useState<readonly TagItem[]>(() => [
        ...tags,
        ...tagRefs.filter((ref) => !tags.some((tag) => tag.tagId === ref.tagId)).map((ref) => ({ ...ref, postCount: EMPTY_POST_COUNT })),
    ])

    const addCategory = async (label: string) => {
        onBeforeRevalidate()
        const result = await runEditorAction(() => createCategoryAction(label))
        if (!result.ok) {
            toast.error(EDITOR_TOAST.CATEGORY_CREATE_FAILED)
            return null
        }

        const category = { ...result.data, postCount: EMPTY_POST_COUNT }
        setCategoryOptions((current) => [...current, category])
        toast.success(EDITOR_TOAST.CATEGORY_CREATED)
        return category
    }

    const addTag = async (label: string) => {
        onBeforeRevalidate()
        const result = await runEditorAction(() => createTagAction(label))
        if (!result.ok) {
            toast.error(EDITOR_TOAST.TAG_CREATE_FAILED)
            return null
        }

        const tag = { ...result.data, postCount: EMPTY_POST_COUNT }
        setTagOptions((current) => [...current, tag])
        toast.success(EDITOR_TOAST.TAG_CREATED)
        return tag
    }

    return { categoryOptions, addCategory, tagOptions, addTag }
}
