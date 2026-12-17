import type { CategoryRecord } from '@entities/category.type'
import type { CommentRecord } from '@entities/comment.type'
import type { ImageAsset } from '@entities/image.type'
import type { MessageRecord } from '@entities/message.type'
import type { TagRecord } from '@entities/tag.type'

export type MockPostContent = {
    title: string
    description: string
    categoryId: number | null
    tagIds: readonly number[]
    isNotice: boolean
    isHide: boolean
    isComment: boolean
}

export type MockPost = MockPostContent & {
    postId: number
    createdAt: Date
    updatedAt: Date
    publishedAt: Date | null
    revision: number
    views: number
    isPublished: boolean
}

export type MockPostDraft = MockPostContent & {
    postId: number
    revision: number
    baseRevision: number
    savedAt: Date
    createdAt: Date
}

export type MockImageAsset = ImageAsset & { isAttached: boolean }

export type MockSiteLinkSection = 'about' | 'tools'

export type MockSiteLink = {
    id: number
    section: MockSiteLinkSection
    slug: string
    label: string
    href: string
    icon: string
    sortOrder: number
    isHide: boolean
}

export type MockSiteProfile = {
    name: string
    handle: string
    roleLabel: string
    tagline: string
    logBio: string
    startedOn: string | null
    location: string
}

export type MockPendingUpload = {
    assetId: string
    s3Key: string
    uploadToken: string
    expiresAt: number
}

export type MockUploadedFile = {
    path: string
    bytes: Uint8Array<ArrayBuffer>
    mimeType: string
}

export type MockDataset = 'default' | 'empty'

export type MockData = {
    dataset: MockDataset
    posts: readonly MockPost[]
    drafts: readonly MockPostDraft[]
    comments: readonly CommentRecord[]
    categories: readonly CategoryRecord[]
    tags: readonly TagRecord[]
    messages: readonly MessageRecord[]
    images: readonly MockImageAsset[]
    siteLinks: readonly MockSiteLink[]
    siteProfile: MockSiteProfile | null
    uploads: readonly MockPendingUpload[]
    files: readonly MockUploadedFile[]
}
