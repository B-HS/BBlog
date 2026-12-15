import type { RefObject } from 'react'
import type { CategoryItem } from '@entities/category.type'
import type { ImageAsset } from '@entities/image.type'
import type { TagItem } from '@entities/tag.type'
import type { EDITOR_TABS } from '@features/editor/editor.constant'

export type EditorTab = (typeof EDITOR_TABS)[number]

export type EditorMode = 'create' | 'edit'

export type SaveIntent = 'draft' | 'publish' | 'update' | 'unpublish'

export type SaveOutcome = 'success' | 'error'

export type SavedPostStatus = 'unsaved' | 'draft' | 'published'

export type SavedPostState = { status: SavedPostStatus; isHide: boolean }

export type ImageListState = 'loading' | 'error' | 'ready'

export type UploadingImage = { id: string; name: string }

export type TextSelection = { start: number; end: number }

export type TextEdit = { text: string; selection: TextSelection }

export type MarkdownStyles = {
    isBold: boolean
    isItalic: boolean
    isStrikethrough: boolean
    isCode: boolean
    isLink: boolean
}

export type BodyEditorHandle = { insertBlock: (markdown: string) => void; focus: () => void }

export type EditorPreviewDates = { createdAt: string; updatedAt?: string }

export type EditorSession = {
    mode: EditorMode
    postId: number | null
    savedPost: SavedPostState
    savingIntent: SaveIntent | null
    failedIntent: SaveIntent | null
    requestSave: (intent: SaveIntent) => void
    dismissSaveError: () => void
    activeTab: EditorTab
    setActiveTab: (tab: EditorTab) => void
    categoryOptions: readonly CategoryItem[]
    addCategory: (label: string) => CategoryItem
    tagOptions: readonly TagItem[]
    addTag: (label: string) => TagItem
    images: readonly ImageAsset[]
    uploadingImages: readonly UploadingImage[]
    imageListState: ImageListState
    retryImageList: () => void
    uploadImageFiles: (files: readonly File[]) => void
    uploadImageFile: (file: File) => Promise<ImageAsset>
    deleteImage: (imageId: string) => Promise<void>
    bodyEditorRef: RefObject<BodyEditorHandle | null>
    previewDates: EditorPreviewDates
}
