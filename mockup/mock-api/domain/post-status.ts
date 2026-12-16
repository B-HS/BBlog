import { MS_PER_DAY } from '../mock-api.constant'
import type { MockPost, MockPostDraft } from '../state/mock-data.type'
import { truncateToSecond } from '../state/mock-clock'

export const POST_LIST_STATUSES = ['all', 'published', 'scheduled', 'draft', 'hidden', 'revising'] as const

export type PostListStatus = (typeof POST_LIST_STATUSES)[number]

type PostPublishState = Pick<MockPost, 'isPublished' | 'publishedAt'>

const PUBLISHED_AT_MIN = new Date('2000-01-01T00:00:00.000Z')
const PUBLISHED_AT_MAX_LEAD_DAYS = 366
const DRAFT_REVISION_NONE = 0

const isPublishTimeReached = (publishedAt: Date | null, now: Date) => publishedAt !== null && publishedAt.getTime() <= now.getTime()

const isPublishedAtInRange = (requested: Date, now: Date) =>
    requested.getTime() >= PUBLISHED_AT_MIN.getTime() && requested.getTime() <= now.getTime() + PUBLISHED_AT_MAX_LEAD_DAYS * MS_PER_DAY

export const derivePostStatus = (post: PostPublishState, now: Date) => {
    if (!post.isPublished) return 'draft' as const
    if (isPublishTimeReached(post.publishedAt, now)) return 'published' as const

    return 'scheduled' as const
}

export type PostStatus = ReturnType<typeof derivePostStatus>

export const isPublicPost = (post: PostPublishState & Pick<MockPost, 'isHide'>, now: Date) =>
    !post.isHide && derivePostStatus(post, now) === 'published'

export const matchesPostListStatus = (post: MockPost, status: PostListStatus, drafts: readonly MockPostDraft[], now: Date) => {
    if (status === 'all') return true
    if (status === 'published') return isPublicPost(post, now)
    if (status === 'scheduled') return post.isPublished && !post.isHide && post.publishedAt !== null && post.publishedAt.getTime() > now.getTime()
    if (status === 'draft') return !post.isPublished
    if (status === 'hidden') return post.isPublished && post.isHide

    return drafts.some((draft) => draft.postId === post.postId)
}

export const resolvePublishedAtOnPublish = ({ current, requested, now }: { current: PostPublishState | null; requested: Date | null; now: Date }) => {
    if (requested) {
        if (!isPublishedAtInRange(requested, now)) return { success: false as const, reason: 'out_of_range' as const }

        const isCurrentlyPublished = current !== null && derivePostStatus(current, now) === 'published'
        if (isCurrentlyPublished && requested.getTime() > now.getTime()) return { success: false as const, reason: 'future_on_published' as const }

        return { success: true as const, publishedAt: truncateToSecond(requested) }
    }

    const currentPublishedAt = current?.publishedAt ?? null
    if (currentPublishedAt && isPublishTimeReached(currentPublishedAt, now)) return { success: true as const, publishedAt: currentPublishedAt }

    return { success: true as const, publishedAt: truncateToSecond(now) }
}

export const resolvePublishedAtOnUnpublish = ({ current, now }: { current: Pick<MockPost, 'publishedAt'>; now: Date }) => {
    if (current.publishedAt && current.publishedAt.getTime() > now.getTime()) return null

    return current.publishedAt
}

export const formatRevision = (postRevision: number, draftRevision: number | null) => `${postRevision}.${draftRevision ?? DRAFT_REVISION_NONE}`
