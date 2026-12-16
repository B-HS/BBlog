import type { RefObject } from 'react'
import type { CategoryItem } from '@entities/category.schema'
import type { ImageAsset } from '@entities/image.schema'
import type { PostStatus, PostTagRef } from '@entities/post.schema'
import type { TagItem } from '@entities/tag.schema'
import type { ApiFailureCode } from '@lib/api/api-response.schema'
import type { EDITOR_REQUIRED_FIELD_LABEL, EDITOR_TABS, PUBLISH_MODES } from '@features/editor/editor.constant'
import type { EditorFormValues } from '@features/editor/editor-form.schema'

export type EditorTab = (typeof EDITOR_TABS)[number]

export type EditorMode = 'create' | 'edit'

export type EditorPostStatus = 'unsaved' | PostStatus

export type PublishMode = (typeof PUBLISH_MODES)[number]

export type ScheduleInput = { mode: PublishMode; date: string; time: string }

export type EditorOperation = 'save' | 'publish' | 'unpublish' | 'discard' | 'reload'

export type ConflictIntent = Extract<EditorOperation, 'save' | 'publish' | 'unpublish'>

export type EditorRequiredField = keyof typeof EDITOR_REQUIRED_FIELD_LABEL

export type EditorDraftProblem = { kind: 'invalid' } | { kind: 'incomplete'; fields: readonly EditorRequiredField[] }

export type EditorProblem =
    | { kind: 'error'; intent: EditorOperation; code: ApiFailureCode; isExplicit: boolean }
    | { kind: 'conflict'; intent: ConflictIntent }
    | { kind: 'unconfirmed' }
    | EditorDraftProblem

export type SaveOutcome =
    | { status: 'saved' }
    | { status: 'skipped' }
    | { status: 'invalid'; problem: EditorDraftProblem }
    | { status: 'conflict' }
    | { status: 'unconfirmed' }
    | { status: 'failed'; code: ApiFailureCode }

export type EditorSavedState = {
    postId: number | null
    status: EditorPostStatus
    publishedAt: string | null
    revision: string | null
    hasDraft: boolean
    draftSavedAt: string | null
    isPublicHidden: boolean
    createdAt: string | null
    updatedAt: string | null
}

export type EditorSnapshot = {
    saved: EditorSavedState
    values: EditorFormValues
    publicValues: EditorFormValues | null
    isDraftStale: boolean
    serverSavedAt: string | null
    commentCount: number
    categoryRef: Pick<CategoryItem, 'categoryId' | 'category'> | null
    tagRefs: readonly PostTagRef[]
}

export type EditorBackup = { values: EditorFormValues; savedAt: string }

export type EditorBackupOffer = EditorBackup & { postId: number | null; isInputStarted: boolean }

export type EditorHandoff = {
    postId: number
    values: EditorFormValues
    activeTab: EditorTab
    schedule: ScheduleInput
    lastSavedAt: string | null
    writtenAt: number
}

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

export type EditorSession = {
    mode: EditorMode
    saved: EditorSavedState
    operation: EditorOperation | null
    isSaving: boolean
    isDirty: boolean
    lastSavedAt: string | null
    problem: EditorProblem | null
    isDraftStale: boolean
    backupOffer: EditorBackupOffer | null
    commentCount: number
    previewNow: string
    schedule: ScheduleInput
    scheduleError: string | null
    setSchedule: (schedule: ScheduleInput) => void
    requestSaveNow: () => void
    requestPublish: () => void
    requestUnpublish: () => Promise<boolean>
    requestDiscardDraft: () => Promise<boolean>
    retryProblem: () => void
    dismissProblem: () => void
    reloadLatest: () => void
    overwriteConflict: () => void
    keepStaleDraft: () => void
    retryUnconfirmedCreate: () => void
    restoreBackup: () => void
    copyBackup: () => void
    dismissBackup: () => void
    markDeleted: () => void
    activeTab: EditorTab
    setActiveTab: (tab: EditorTab) => void
    categoryOptions: readonly CategoryItem[]
    addCategory: (label: string) => Promise<CategoryItem | null>
    tagOptions: readonly TagItem[]
    addTag: (label: string) => Promise<TagItem | null>
    images: readonly ImageAsset[]
    uploadingImages: readonly UploadingImage[]
    imageListState: ImageListState
    retryImageList: () => void
    uploadImageFiles: (files: readonly File[]) => void
    uploadImageFile: (file: File) => Promise<ImageAsset>
    deleteImage: (imageId: string) => Promise<boolean>
    bodyEditorRef: RefObject<BodyEditorHandle | null>
}
