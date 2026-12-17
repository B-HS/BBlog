import { CATEGORY_ID } from '@entities/category.fixture'
import { SPECIAL_POST_ID } from '@entities/post-special.constant'
import { MS_PER_DAY, MS_PER_HOUR, MS_PER_MINUTE } from '../mock-api.constant'

export const MOCK_POST_ID = {
    ...SPECIAL_POST_ID,
    STALE_REVISING: 39,
    REVISING: 41,
    SCHEDULED: 46,
    UNCATEGORIZED_DRAFT: 47,
    MISSING: 9999,
} as const

export const MOCK_SEED_REVISION = {
    DEFAULT: 0,
    REVISING_POST: 2,
    REVISING_DRAFT: 1,
    STALE_POST: 3,
    STALE_DRAFT_BASE: 2,
    STALE_DRAFT: 2,
} as const

export const MOCK_SEED_OFFSET_MS = {
    SCHEDULED_LEAD: 10 * MS_PER_MINUTE,
    SCHEDULED_CREATED: MS_PER_DAY,
    UNCATEGORIZED_CREATED: 3 * MS_PER_HOUR,
    REVISING_SAVED: 30 * MS_PER_MINUTE,
    STALE_SAVED: 2 * MS_PER_DAY,
    SCHEDULED_COMMENT: MS_PER_HOUR,
} as const

export const MOCK_SCHEDULED_POST = {
    title: '예약 발행 시험 글: 공개 시각 전에는 어디에도 보이면 안 됩니다',
    marker: '예약 글 본문 표식 QA-SCHEDULED-46',
    categoryId: CATEGORY_ID.NEXTJS,
    tagNames: ['cache', 'vercel'],
} as const

export const MOCK_UNCATEGORIZED_DRAFT = {
    title: '카테고리를 아직 고르지 않은 초안',
    marker: '카테고리 없는 초안 본문 표식 QA-DRAFT-47',
} as const

export const MOCK_REVISING_DRAFT = {
    titleSuffix: ' (작업본)',
    marker: '작업본에만 있는 문장 QA-REVISING-41',
} as const

export const MOCK_STALE_DRAFT = {
    titleSuffix: ' (오래된 작업본)',
    marker: '오래된 작업본에만 있는 문장 QA-STALE-39',
} as const

export const MOCK_SCHEDULED_COMMENT = '예약 글에 미리 달린 댓글 QA-COMMENT-46'

export const MOCK_TOOL_ICON_BY_SLUG: Record<string, string> = {
    storage: 'box',
    mail: 'mail',
    deal: 'flame',
    calendar: 'calendar',
    luck: 'clover',
    badge: 'image',
    rirekisyo: 'file-text',
}

export const MOCK_TOOL_SORT_STEP = 10

export const MOCK_ABOUT_LINKS = [
    { slug: 'github', label: '깃허브', href: 'https://github.com/B-HS', icon: 'github' },
    { slug: 'resume', label: '이력서', href: 'https://resume.gumyo.net', icon: 'scroll-text' },
    { slug: 'portfolio', label: '포트폴리오', href: 'https://pf.hyns.dev', icon: 'paperclip' },
    { slug: 'email', label: '이메일', href: 'mailto:hs@gumyo.net', icon: 'mail' },
] as const

export const MOCK_SITE_PROFILE = {
    name: 'Hyunseok Byun',
    handle: '@B-HS',
    roleLabel: 'Frontend Developer',
    tagline: '잡식성 개발자',
    logBio: 'テッテレー',
    startedOn: '2023-04-01',
    location: 'South Korea @ Seoul',
} as const

export const MOCK_POST_FIGURES = [
    { path: '/fixtures/post/build-output-diff.svg', width: 1200, height: 640, sizeBytes: 5120, createdAt: '2026-11-18T04:50:00.000Z' },
    { path: '/fixtures/post/cookies-isr-lanes.svg', width: 1200, height: 640, sizeBytes: 4864, createdAt: '2026-11-18T04:55:00.000Z' },
] as const
