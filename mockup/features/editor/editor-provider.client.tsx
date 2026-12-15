'use client'

import { useEffect, useRef, useState, type FC, type PropsWithChildren } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { FormProvider, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import type { CategoryItem } from '@entities/category.type'
import type { ImageAsset } from '@entities/image.type'
import type { TagItem } from '@entities/tag.type'
import {
    DELETE_SIMULATION_MS,
    EDITOR_TOAST,
    IMAGE_LIST_RETRY_SIMULATION_MS,
    SAVE_SIMULATION_MS,
    UPLOAD_SIMULATION_MS,
} from '@features/editor/editor.constant'
import type {
    BodyEditorHandle,
    EditorMode,
    EditorPreviewDates,
    EditorSession,
    EditorTab,
    ImageListState,
    SavedPostState,
    SavedPostStatus,
    SaveIntent,
    SaveOutcome,
    UploadingImage,
} from '@features/editor/editor.type'
import { EDITOR_FORM_SCHEMA, type EditorFormValues } from '@features/editor/editor-form.schema'
import { EditorSessionContext } from '@features/editor/editor-session-context'
import { validateImageFile } from '@features/editor/validate-image-file'
import { wait } from '@features/editor/wait'
import type { MockState } from '@lib/mock/variant.constant'

type EditorProviderProps = PropsWithChildren<{
    mode: EditorMode
    postId: number | null
    initialValues: EditorFormValues
    initialSavedPost: SavedPostState
    saveOutcome: SaveOutcome
    initialFailedIntent: SaveIntent | null
    categories: readonly CategoryItem[]
    tags: readonly TagItem[]
    imageSamples: readonly ImageAsset[]
    imageBlock: MockState
    previewDates: EditorPreviewDates
}>

const IMAGE_LIST_STATE_BY_BLOCK = { normal: 'ready', empty: 'ready', loading: 'loading', error: 'error' } as const satisfies Record<
    MockState,
    ImageListState
>
const NEXT_STATUS_BY_INTENT = { draft: 'draft', publish: 'published', update: 'published', unpublish: 'draft' } as const satisfies Record<
    SaveIntent,
    SavedPostStatus
>
const UPLOAD_KEY_PREFIX = 'blog/'

const getNextId = (ids: readonly number[]) => Math.max(0, ...ids) + 1

export const EditorProvider: FC<EditorProviderProps> = ({
    mode,
    postId,
    initialValues,
    initialSavedPost,
    saveOutcome,
    initialFailedIntent,
    categories,
    tags,
    imageSamples,
    imageBlock,
    previewDates,
    children,
}) => {
    const bodyEditorRef = useRef<BodyEditorHandle | null>(null)
    const uploadSequenceRef = useRef(0)
    const pendingUploadSequenceRef = useRef(0)

    const [activeTab, setActiveTab] = useState<EditorTab>('write')
    const [savedPost, setSavedPost] = useState(initialSavedPost)
    const [savingIntent, setSavingIntent] = useState<SaveIntent | null>(null)
    const [failedIntent, setFailedIntent] = useState(initialFailedIntent)
    const [categoryOptions, setCategoryOptions] = useState(categories)
    const [tagOptions, setTagOptions] = useState(tags)
    const [images, setImages] = useState<readonly ImageAsset[]>(imageBlock === 'empty' ? [] : imageSamples)
    const [uploadingImages, setUploadingImages] = useState<readonly UploadingImage[]>([])
    const [imageListState, setImageListState] = useState<ImageListState>(IMAGE_LIST_STATE_BY_BLOCK[imageBlock])

    const form = useForm({ resolver: zodResolver(EDITOR_FORM_SCHEMA), defaultValues: initialValues })
    const { isDirty } = form.formState
    const hasServerRecord = mode === 'edit' || savedPost.status !== 'unsaved'

    const runSave = async (intent: SaveIntent) => {
        setSavingIntent(intent)
        await wait(SAVE_SIMULATION_MS)
        setSavingIntent(null)

        if (saveOutcome === 'error') {
            setFailedIntent(intent)
            toast.error(hasServerRecord ? EDITOR_TOAST.UPDATE_FAILED : EDITOR_TOAST.CREATE_FAILED)
            return
        }

        const values = form.getValues()
        setFailedIntent(null)
        setSavedPost({ status: NEXT_STATUS_BY_INTENT[intent], isHide: intent === 'unpublish' ? savedPost.isHide : values.isHide })
        if (intent !== 'unpublish') form.reset(values)
        toast.success(hasServerRecord ? EDITOR_TOAST.UPDATED : EDITOR_TOAST.CREATED)
    }

    const requestSave = (intent: SaveIntent) => {
        if (savingIntent) return

        if (intent === 'unpublish') {
            runSave(intent)
            return
        }

        form.handleSubmit(
            () => runSave(intent),
            (errors) => setActiveTab(errors.title || errors.description ? 'write' : 'settings'),
        )()
    }

    const addCategory = (label: string) => {
        const category = {
            categoryId: getNextId(categoryOptions.map((item) => item.categoryId)),
            category: label,
            isHide: false,
            postCount: 0,
        } as const
        setCategoryOptions([...categoryOptions, category])
        toast.success(EDITOR_TOAST.CATEGORY_CREATED)

        return category
    }

    const addTag = (label: string) => {
        const tag = { tagId: getNextId(tagOptions.map((item) => item.tagId)), tag: label, postCount: 0 }
        setTagOptions([...tagOptions, tag])
        toast.success(EDITOR_TOAST.TAG_CREATED)

        return tag
    }

    const uploadImageFile = async (file: File) => {
        uploadSequenceRef.current += 1
        const sequence = uploadSequenceRef.current
        const sample = imageSamples[(sequence - 1) % imageSamples.length]
        await wait(UPLOAD_SIMULATION_MS)
        if (!sample) throw new Error('No image sample')

        const asset = { ...sample, id: `upload-${sequence}`, r2Key: `${UPLOAD_KEY_PREFIX}${file.name}`, sizeBytes: file.size }
        setImages((current) => [asset, ...current])

        return asset
    }

    const uploadImageFiles = (files: readonly File[]) => {
        files.forEach(async (file) => {
            const errorMessage = validateImageFile(file)
            if (errorMessage) {
                toast.error(errorMessage)
                return
            }

            pendingUploadSequenceRef.current += 1
            const uploadingId = `uploading-${pendingUploadSequenceRef.current}`
            setUploadingImages((current) => [...current, { id: uploadingId, name: file.name }])

            try {
                await uploadImageFile(file)
                toast.success(`${file.name} 업로드 완료`)
            } catch {
                toast.error(EDITOR_TOAST.IMAGE_UPLOAD_FAILED)
            } finally {
                setUploadingImages((current) => current.filter((item) => item.id !== uploadingId))
            }
        })
    }

    const deleteImage = async (imageId: string) => {
        await wait(DELETE_SIMULATION_MS)
        setImages((current) => current.filter((image) => image.id !== imageId))
        toast.success(EDITOR_TOAST.IMAGE_DELETED)
    }

    const retryImageList = async () => {
        setImageListState('loading')
        await wait(IMAGE_LIST_RETRY_SIMULATION_MS)
        setImageListState('ready')
    }

    const session: EditorSession = {
        mode,
        postId,
        savedPost,
        savingIntent,
        failedIntent,
        requestSave,
        dismissSaveError: () => setFailedIntent(null),
        activeTab,
        setActiveTab,
        categoryOptions,
        addCategory,
        tagOptions,
        addTag,
        images,
        uploadingImages,
        imageListState,
        retryImageList,
        uploadImageFiles,
        uploadImageFile,
        deleteImage,
        bodyEditorRef,
        previewDates,
    }

    useEffect(() => {
        if (!isDirty) return

        const handleBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault()
        window.addEventListener('beforeunload', handleBeforeUnload)

        return () => window.removeEventListener('beforeunload', handleBeforeUnload)
    }, [isDirty])

    return (
        <FormProvider {...form}>
            <EditorSessionContext value={session}>{children}</EditorSessionContext>
        </FormProvider>
    )
}
