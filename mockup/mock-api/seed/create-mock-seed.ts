import { CATEGORY_FIXTURES } from '@entities/category.fixture'
import { COMMENT_FIXTURES, COMMENTER } from '@entities/comment.fixture'
import { IMAGE_FIXTURES } from '@entities/image.fixture'
import { MESSAGE_FIXTURES } from '@entities/message-all.fixture'
import { TOOL_LINKS } from '@entities/owner.constant'
import { POST_FIXTURES } from '@entities/post.fixture'
import type { PostRecord } from '@entities/post.type'
import { TAG_FIXTURES } from '@entities/tag.fixture'
import { MOCK_FIXTURE_PATH_PREFIX } from '../mock-api.constant'
import type { MockData, MockDataset, MockImageAsset, MockPost, MockPostDraft, MockSiteLink } from '../state/mock-data.type'
import { truncateToSecond } from '../state/mock-clock'
import { MOCK_RASTER_MIME_TYPE, toAbsoluteFixtureUrl, toRasterFixtureUrl, toRasterMarkdown } from './fixture-url'
import {
    MOCK_POST_FIGURES,
    MOCK_POST_ID,
    MOCK_REVISING_DRAFT,
    MOCK_SCHEDULED_COMMENT,
    MOCK_SCHEDULED_POST,
    MOCK_SEED_OFFSET_MS,
    MOCK_SEED_REVISION,
    MOCK_ABOUT_LINKS,
    MOCK_STALE_DRAFT,
    MOCK_TOOL_ICON_BY_SLUG,
    MOCK_SITE_PROFILE,
    MOCK_TOOL_SORT_STEP,
    MOCK_UNCATEGORIZED_DRAFT,
} from './mock-seed.constant'

const FALLBACK_TOOL_ICON = 'link'
const POST_FIGURE_ID_BASE = 100
const UUID_SUFFIX_DIGITS = 12
const VECTOR_EXTENSION_PATTERN = /\.svg$/
const RASTER_EXTENSION = '.webp'

const SEED_REVISION_BY_POST_ID: Partial<Record<number, number>> = {
    [MOCK_POST_ID.REVISING]: MOCK_SEED_REVISION.REVISING_POST,
    [MOCK_POST_ID.STALE_REVISING]: MOCK_SEED_REVISION.STALE_POST,
}

const toImageAssetId = (sequence: number) => `00000000-0000-4000-9000-${String(sequence).padStart(UUID_SUFFIX_DIGITS, '0')}`

const toR2Key = (fixturePath: string) => fixturePath.slice(MOCK_FIXTURE_PATH_PREFIX.length).replace(VECTOR_EXTENSION_PATTERN, RASTER_EXTENSION)

const findTagIds = (names: readonly string[]) => TAG_FIXTURES.filter((tag) => names.includes(tag.tag)).map((tag) => tag.tagId)

const toMockPost = (post: PostRecord): MockPost => ({
    postId: post.postId,
    categoryId: post.categoryId,
    title: post.title,
    description: toRasterMarkdown(post.description),
    tagIds: post.tags.map((tag) => tag.tagId),
    isNotice: post.isNotice,
    isHide: post.isHide,
    isComment: post.isComment,
    createdAt: new Date(post.createdAt),
    updatedAt: new Date(post.updatedAt),
    publishedAt: post.isPublished ? new Date(post.createdAt) : null,
    revision: SEED_REVISION_BY_POST_ID[post.postId] ?? MOCK_SEED_REVISION.DEFAULT,
    views: post.views,
    isPublished: post.isPublished,
})

const createScheduledPost = (now: Date): MockPost => {
    const createdAt = truncateToSecond(new Date(now.getTime() - MOCK_SEED_OFFSET_MS.SCHEDULED_CREATED))

    return {
        postId: MOCK_POST_ID.SCHEDULED,
        categoryId: MOCK_SCHEDULED_POST.categoryId,
        title: MOCK_SCHEDULED_POST.title,
        description: [
            '공개 시각이 오기 전에는 목록, 검색, 상세, 이웃 글, 사이트맵, 피드, OG 이미지, 마크다운 경로 어디에도 보이면 안 되는 글입니다.',
            '## 확인할 것',
            '- 목 시계를 공개 시각 뒤로 옮기면 목록 맨 위에 나타납니다.\n- 공개 전에는 상세 주소가 404 입니다.',
            MOCK_SCHEDULED_POST.marker,
        ].join('\n\n'),
        tagIds: findTagIds(MOCK_SCHEDULED_POST.tagNames),
        isNotice: false,
        isHide: false,
        isComment: true,
        createdAt,
        updatedAt: createdAt,
        publishedAt: truncateToSecond(new Date(now.getTime() + MOCK_SEED_OFFSET_MS.SCHEDULED_LEAD)),
        revision: MOCK_SEED_REVISION.DEFAULT,
        views: 0,
        isPublished: true,
    }
}

const createUncategorizedDraft = (now: Date): MockPost => {
    const createdAt = truncateToSecond(new Date(now.getTime() - MOCK_SEED_OFFSET_MS.UNCATEGORIZED_CREATED))

    return {
        postId: MOCK_POST_ID.UNCATEGORIZED_DRAFT,
        categoryId: null,
        title: MOCK_UNCATEGORIZED_DRAFT.title,
        description: `아직 카테고리를 정하지 않은 초안입니다.\n\n${MOCK_UNCATEGORIZED_DRAFT.marker}`,
        tagIds: [],
        isNotice: false,
        isHide: false,
        isComment: true,
        createdAt,
        updatedAt: createdAt,
        publishedAt: null,
        revision: MOCK_SEED_REVISION.DEFAULT,
        views: 0,
        isPublished: false,
    }
}

const createDraftFor = (
    post: MockPost,
    {
        titleSuffix,
        marker,
        revision,
        baseRevision,
        savedAt,
    }: { titleSuffix: string; marker: string; revision: number; baseRevision: number; savedAt: Date },
): MockPostDraft => ({
    postId: post.postId,
    title: `${post.title}${titleSuffix}`,
    description: `${post.description}\n\n## 작업본에서 더한 절\n\n${marker}`,
    categoryId: post.categoryId,
    tagIds: post.tagIds,
    isNotice: post.isNotice,
    isHide: post.isHide,
    isComment: post.isComment,
    revision,
    baseRevision,
    savedAt,
    createdAt: savedAt,
})

const createSeedDrafts = (posts: readonly MockPost[], now: Date) => {
    const revisingPost = posts.find((post) => post.postId === MOCK_POST_ID.REVISING)
    const stalePost = posts.find((post) => post.postId === MOCK_POST_ID.STALE_REVISING)
    const revisingDraft = revisingPost
        ? [
              createDraftFor(revisingPost, {
                  titleSuffix: MOCK_REVISING_DRAFT.titleSuffix,
                  marker: MOCK_REVISING_DRAFT.marker,
                  revision: MOCK_SEED_REVISION.REVISING_DRAFT,
                  baseRevision: revisingPost.revision,
                  savedAt: truncateToSecond(new Date(now.getTime() - MOCK_SEED_OFFSET_MS.REVISING_SAVED)),
              }),
          ]
        : []
    const staleDraft = stalePost
        ? [
              createDraftFor(stalePost, {
                  titleSuffix: MOCK_STALE_DRAFT.titleSuffix,
                  marker: MOCK_STALE_DRAFT.marker,
                  revision: MOCK_SEED_REVISION.STALE_DRAFT,
                  baseRevision: MOCK_SEED_REVISION.STALE_DRAFT_BASE,
                  savedAt: truncateToSecond(new Date(now.getTime() - MOCK_SEED_OFFSET_MS.STALE_SAVED)),
              }),
          ]
        : []

    return [...revisingDraft, ...staleDraft]
}

const createSeedComments = (now: Date) => {
    const fixtures = COMMENT_FIXTURES.map((comment) => ({ ...comment, userImage: toAbsoluteFixtureUrl(comment.userImage) }))
    const createdAt = truncateToSecond(new Date(now.getTime() - MOCK_SEED_OFFSET_MS.SCHEDULED_COMMENT)).toISOString()

    return [
        ...fixtures,
        {
            commentId: fixtures.length + 1,
            postId: MOCK_POST_ID.SCHEDULED,
            userId: COMMENTER.VISITOR.userId,
            userName: COMMENTER.VISITOR.userName,
            userImage: COMMENTER.VISITOR.userImage,
            comment: MOCK_SCHEDULED_COMMENT,
            createdAt,
            updatedAt: createdAt,
            isHide: false,
        },
    ]
}

const createSeedMessages = () =>
    MESSAGE_FIXTURES.map((message) => ({
        ...message,
        images: message.images.map((image) => ({ ...image, url: toRasterFixtureUrl(image.url), mimeType: MOCK_RASTER_MIME_TYPE })),
        user: { ...message.user, image: toAbsoluteFixtureUrl(message.user.image) },
    }))

const createSeedImages = (): MockImageAsset[] => [
    ...IMAGE_FIXTURES.map((image) => ({
        ...image,
        r2Key: toR2Key(image.url),
        url: toRasterFixtureUrl(image.url),
        mimeType: MOCK_RASTER_MIME_TYPE,
        isAttached: false,
    })),
    ...MOCK_POST_FIGURES.map((figure, index) => ({
        id: toImageAssetId(POST_FIGURE_ID_BASE + index),
        r2Key: toR2Key(figure.path),
        url: toRasterFixtureUrl(figure.path),
        mimeType: MOCK_RASTER_MIME_TYPE,
        sizeBytes: figure.sizeBytes,
        width: figure.width,
        height: figure.height,
        createdAt: figure.createdAt,
        isAttached: false,
    })),
]

const createSeedSiteLinks = (): MockSiteLink[] => [
    ...TOOL_LINKS.map((link, index) => ({
        id: index + 1,
        section: 'tools' as const,
        slug: link.id,
        label: link.label,
        href: link.href,
        icon: MOCK_TOOL_ICON_BY_SLUG[link.id] ?? FALLBACK_TOOL_ICON,
        sortOrder: (index + 1) * MOCK_TOOL_SORT_STEP,
        isHide: false,
    })),
    ...MOCK_ABOUT_LINKS.map((link, index) => ({
        id: TOOL_LINKS.length + index + 1,
        section: 'about' as const,
        slug: `about-${link.slug}`,
        label: link.label,
        href: link.href,
        icon: link.icon,
        sortOrder: (index + 1) * MOCK_TOOL_SORT_STEP,
        isHide: false,
    })),
]

export const createMockSeed = (now: Date, dataset: MockDataset): MockData => {
    if (dataset === 'empty') {
        return {
            dataset,
            posts: [],
            drafts: [],
            comments: [],
            categories: [],
            tags: [],
            messages: [],
            images: [],
            siteLinks: createSeedSiteLinks(),
            siteProfile: { ...MOCK_SITE_PROFILE },
            uploads: [],
            files: [],
        }
    }

    const posts = [...POST_FIXTURES.map(toMockPost), createScheduledPost(now), createUncategorizedDraft(now)]

    return {
        dataset,
        posts,
        drafts: createSeedDrafts(posts, now),
        comments: createSeedComments(now),
        categories: [...CATEGORY_FIXTURES],
        tags: [...TAG_FIXTURES],
        messages: createSeedMessages(),
        images: createSeedImages(),
        siteLinks: createSeedSiteLinks(),
        siteProfile: { ...MOCK_SITE_PROFILE },
        uploads: [],
        files: [],
    }
}
