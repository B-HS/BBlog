import { parseArgs } from 'node:util'
import { z } from 'zod'
import { POST_FIXTURES } from '../../entities/post.fixture'
import { TAG_FIXTURES } from '../../entities/tag.fixture'
import { MOCK_VIEWER_COOKIE } from '../../mock-api/mock-api.constant'
import {
    MOCK_POST_ID,
    MOCK_REVISING_DRAFT,
    MOCK_SCHEDULED_COMMENT,
    MOCK_SCHEDULED_POST,
    MOCK_STALE_DRAFT,
    MOCK_UNCATEGORIZED_DRAFT,
} from '../../mock-api/seed/mock-seed.constant'
import { containsText, controlMock, createQaReport, isServerReachable, QA_OPTION_DEFINITIONS, qaOptionsSchema, requestPage, sleep } from './qa-common'

type AppearCheck = { label: string; path: string; isVisible: (page: Awaited<ReturnType<typeof requestPage>>) => boolean }

const MS_PER_SECOND = 1000
const CLOCK_ADVANCE_SECONDS = 700
const DEFAULT_APPEAR_TIMEOUT_SECONDS = 360
const APPEAR_POLL_INTERVAL_MS = 15 * MS_PER_SECOND
const LIST_LIMIT = 100
const SCHEDULED_KEYWORD = '예약 발행 시험'
const SCHEDULED_CATEGORY_ID = MOCK_SCHEDULED_POST.categoryId
const SCHEDULED_TAG_IDS = TAG_FIXTURES.filter((tag) => MOCK_SCHEDULED_POST.tagNames.some((name) => name === tag.tag)).map((tag) => tag.tagId)
const OG_VARIANTS = ['card', 'wide', 'standard', 'square'] as const
const HIDDEN_POST_IDS = [MOCK_POST_ID.SCHEDULED, MOCK_POST_ID.DRAFT, MOCK_POST_ID.DRAFT_SECOND, MOCK_POST_ID.HIDDEN, MOCK_POST_ID.UNCATEGORIZED_DRAFT]

const { values } = parseArgs({
    options: { ...QA_OPTION_DEFINITIONS, 'appear-timeout': { type: 'string' }, 'skip-appear': { type: 'boolean' } },
    strict: true,
})
const options = qaOptionsSchema.parse(values)
const appearTimeoutSeconds = z.coerce.number().int().nonnegative().default(DEFAULT_APPEAR_TIMEOUT_SECONDS).parse(values['appear-timeout'])
const isAppearSkipped = values['skip-appear'] ?? false
const report = createQaReport('qa-leak', options.out)

const findPostTitle = (postId: number) => POST_FIXTURES.find((post) => post.postId === postId)?.title ?? `post ${postId}`

const FORBIDDEN_TEXTS = [
    { label: '예약 46 제목', text: MOCK_SCHEDULED_POST.title },
    { label: '예약 46 본문', text: MOCK_SCHEDULED_POST.marker },
    { label: '예약 46 댓글', text: MOCK_SCHEDULED_COMMENT },
    { label: '초안 43 제목', text: findPostTitle(MOCK_POST_ID.DRAFT) },
    { label: '초안 44 제목', text: findPostTitle(MOCK_POST_ID.DRAFT_SECOND) },
    { label: '숨김 45 제목', text: findPostTitle(MOCK_POST_ID.HIDDEN) },
    { label: '초안 47 제목', text: MOCK_UNCATEGORIZED_DRAFT.title },
    { label: '초안 47 본문', text: MOCK_UNCATEGORIZED_DRAFT.marker },
    { label: '작업본 41 본문', text: MOCK_REVISING_DRAFT.marker },
    { label: '작업본 39 본문', text: MOCK_STALE_DRAFT.marker },
]

const latestTitle = findPostTitle(MOCK_POST_ID.LATEST)
const longTitle = findPostTitle(MOCK_POST_ID.LONG)

const ROOT_TEXT_PAGES: readonly { path: string; control: string | null }[] = [
    { path: '/', control: latestTitle },
    { path: '/article', control: latestTitle },
    { path: `/article?keyword=${encodeURIComponent(SCHEDULED_KEYWORD)}`, control: null },
    { path: `/article?categoryId=${SCHEDULED_CATEGORY_ID}`, control: longTitle },
    ...SCHEDULED_TAG_IDS.map((tagId) => ({ path: `/article?tagIds=${tagId}`, control: longTitle })),
    { path: '/article?notice=true', control: findPostTitle(MOCK_POST_ID.NOTICE_REDESIGN) },
    { path: '/article?page=2', control: null },
    { path: `/article/${MOCK_POST_ID.LATEST}`, control: latestTitle },
    { path: `/article/${MOCK_POST_ID.LONG}`, control: longTitle },
    { path: `/article/${MOCK_POST_ID.STALE_REVISING}`, control: findPostTitle(MOCK_POST_ID.STALE_REVISING) },
    { path: '/login', control: latestTitle },
    { path: '/log', control: null },
    { path: '/sitemap.xml', control: `/article/${MOCK_POST_ID.LATEST}<` },
    { path: '/feed.xml', control: latestTitle },
    { path: '/llms.txt', control: `/article/${MOCK_POST_ID.LATEST}` },
    { path: `/article/${MOCK_POST_ID.LONG}.md`, control: longTitle },
]

const ROOT_NOT_FOUND_PAGES = [
    ...HIDDEN_POST_IDS.map((postId) => `/article/${postId}`),
    ...HIDDEN_POST_IDS.map((postId) => `/article/${postId}.md`),
    ...OG_VARIANTS.map((variant) => `/og/article/${MOCK_POST_ID.SCHEDULED}/${variant}`),
    `/og/article/${MOCK_POST_ID.DRAFT}/card`,
    `/preview/${MOCK_POST_ID.SCHEDULED}`,
    `/edit/${MOCK_POST_ID.SCHEDULED}`,
]

const postListSchema = z.object({ data: z.array(z.object({ postId: z.number() })), pagination: z.object({ total: z.number() }) })
const feedSchema = z.object({ data: z.object({ posts: z.array(z.object({ postId: z.number() })) }) })
const detailSchema = z.object({ data: z.object({ next: z.object({ postId: z.number() }).nullable() }) })
const categoryListSchema = z.object({ data: z.object({ categories: z.array(z.object({ categoryId: z.number(), postCount: z.number() })) }) })
const tagListSchema = z.object({ data: z.object({ tags: z.array(z.object({ tagId: z.number(), postCount: z.number() })) }) })

const fetchApi = async (path: string, viewer?: 'admin') => {
    const response = await fetch(new URL(path, options.api), { headers: viewer ? { Cookie: `${MOCK_VIEWER_COOKIE}=${viewer}` } : {} })
    const body: unknown = await response.json()

    return { status: response.status, body }
}

const readCounts = async () => {
    const categories = categoryListSchema.safeParse((await fetchApi('/api/blog/categories')).body)
    const tags = tagListSchema.safeParse((await fetchApi('/api/blog/tags')).body)
    const tagItems = tags.success ? tags.data.data.tags : []

    return {
        category: categories.success
            ? (categories.data.data.categories.find((item) => item.categoryId === SCHEDULED_CATEGORY_ID)?.postCount ?? -1)
            : -1,
        tags: SCHEDULED_TAG_IDS.map((tagId) => tagItems.find((item) => item.tagId === tagId)?.postCount ?? -1),
    }
}

const checkApiBefore = async () => {
    const group = 'API 손님(공개 전)'
    const list = postListSchema.safeParse((await fetchApi(`/api/blog/posts?view=summary&limit=${LIST_LIMIT}`)).body)
    const listIds = list.success ? list.data.data.map((post) => post.postId) : []
    report.check(
        group,
        '목록에 비공개 글 없음',
        list.success && HIDDEN_POST_IDS.every((postId) => !listIds.includes(postId)),
        `목록 id: ${listIds.join(',')}`,
    )

    const search = postListSchema.safeParse((await fetchApi(`/api/blog/posts?view=summary&keyword=${encodeURIComponent(SCHEDULED_KEYWORD)}`)).body)
    report.check(
        group,
        '검색 결과 0',
        search.success && search.data.pagination.total === 0,
        `total=${search.success ? search.data.pagination.total : '-'}`,
    )

    const feed = feedSchema.safeParse((await fetchApi('/api/blog/posts/feed')).body)
    report.check(group, '피드에 46 없음', feed.success && !feed.data.data.posts.some((post) => post.postId === MOCK_POST_ID.SCHEDULED))

    const latest = detailSchema.safeParse((await fetchApi(`/api/blog/posts/${MOCK_POST_ID.LATEST}`)).body)
    report.check(
        group,
        '42 의 다음 글 없음',
        latest.success && latest.data.data.next === null,
        `next=${latest.success ? JSON.stringify(latest.data.data.next) : '-'}`,
    )

    for (const postId of HIDDEN_POST_IDS) {
        report.check(group, `상세 ${postId} 404`, (await fetchApi(`/api/blog/posts/${postId}`)).status === 404)
        report.check(group, `댓글 ${postId} 404`, (await fetchApi(`/api/blog/comments?postId=${postId}`)).status === 404)
    }
    report.check(group, '썸네일 46 404', (await fetch(new URL(`/api/blog/posts/${MOCK_POST_ID.SCHEDULED}/thumbnail`, options.api))).status === 404)

    const scheduled = postListSchema.safeParse((await fetchApi('/api/blog/posts?view=summary&status=scheduled', 'admin')).body)
    report.check('API admin', '예약 목록에 46 있음', scheduled.success && scheduled.data.data.some((post) => post.postId === MOCK_POST_ID.SCHEDULED))
}

const checkRootBefore = async () => {
    for (const { path, control } of ROOT_TEXT_PAGES) {
        const page = await requestPage(options.base, path)
        const leaked = FORBIDDEN_TEXTS.filter(({ text }) => containsText(page.body, text))
        const group = `앱 손님(공개 전) ${path}`
        if (control)
            report.check(
                group,
                `대조군: 공개 내용 '${control}' 있음`,
                containsText(page.body, control),
                `status=${page.status}, 공개 내용이 없어 누출 검사가 의미 없음`,
            )
        report.check(
            group,
            '비공개 글 내용 없음',
            page.error === null && page.status < 500 && leaked.length === 0,
            page.error ?? `status=${page.status}, 노출: ${leaked.map((item) => item.label).join(', ')}`,
        )
    }
    for (const path of ROOT_NOT_FOUND_PAGES) {
        const page = await requestPage(options.base, path)
        report.check(`앱 손님(공개 전) ${path}`, 'status 404', page.status === 404, page.error ?? `status=${page.status}`)
    }
}

const checkApiAfter = async (countsBefore: Awaited<ReturnType<typeof readCounts>>) => {
    const group = 'API 손님(시계 +700초)'
    report.check(group, '상세 46 200', (await fetchApi(`/api/blog/posts/${MOCK_POST_ID.SCHEDULED}`)).status === 200)

    const feed = feedSchema.safeParse((await fetchApi('/api/blog/posts/feed')).body)
    report.check(group, '피드 맨 위가 46', feed.success && feed.data.data.posts[0]?.postId === MOCK_POST_ID.SCHEDULED)

    const latest = detailSchema.safeParse((await fetchApi(`/api/blog/posts/${MOCK_POST_ID.LATEST}`)).body)
    report.check(group, '42 의 다음 글이 46', latest.success && latest.data.data.next?.postId === MOCK_POST_ID.SCHEDULED)

    const countsAfter = await readCounts()
    report.check(group, '카테고리 글 수 +1', countsAfter.category === countsBefore.category + 1, `${countsBefore.category} → ${countsAfter.category}`)
    report.check(
        group,
        '태그 글 수 +1',
        countsAfter.tags.length > 0 && countsAfter.tags.every((count, index) => count === (countsBefore.tags[index] ?? -1) + 1),
        `${countsBefore.tags.join(',')} → ${countsAfter.tags.join(',')}`,
    )
}

const APPEAR_CHECKS: readonly AppearCheck[] = [
    { label: '홈에 46 제목', path: '/', isVisible: (page) => containsText(page.body, MOCK_SCHEDULED_POST.title) },
    { label: '목록에 46 제목', path: '/article', isVisible: (page) => containsText(page.body, MOCK_SCHEDULED_POST.title) },
    { label: '상세 46 200', path: `/article/${MOCK_POST_ID.SCHEDULED}`, isVisible: (page) => page.status === 200 },
    { label: '42 의 다음 글 46', path: `/article/${MOCK_POST_ID.LATEST}`, isVisible: (page) => containsText(page.body, MOCK_SCHEDULED_POST.title) },
    { label: '사이트맵에 46', path: '/sitemap.xml', isVisible: (page) => page.body.includes(`/article/${MOCK_POST_ID.SCHEDULED}<`) },
    { label: '피드에 46', path: '/feed.xml', isVisible: (page) => containsText(page.body, MOCK_SCHEDULED_POST.title) },
    { label: 'llms.txt 에 46', path: '/llms.txt', isVisible: (page) => page.body.includes(`/article/${MOCK_POST_ID.SCHEDULED}`) },
    { label: '마크다운 46 200', path: `/article/${MOCK_POST_ID.SCHEDULED}.md`, isVisible: (page) => page.status === 200 },
    { label: 'OG 46 200', path: `/og/article/${MOCK_POST_ID.SCHEDULED}/card`, isVisible: (page) => page.status === 200 },
]

const waitForAppearance = async () => {
    const startedAt = Date.now()
    const deadline = startedAt + appearTimeoutSeconds * MS_PER_SECOND
    const appearedAt = new Map<string, number>()

    while (appearedAt.size < APPEAR_CHECKS.length) {
        for (const check of APPEAR_CHECKS.filter((item) => !appearedAt.has(item.label))) {
            await requestPage(options.base, check.path)
            if (check.isVisible(await requestPage(options.base, check.path))) appearedAt.set(check.label, Date.now())
        }
        if (appearedAt.size === APPEAR_CHECKS.length || Date.now() >= deadline) break
        await sleep(APPEAR_POLL_INTERVAL_MS)
    }

    APPEAR_CHECKS.forEach((check) => {
        const at = appearedAt.get(check.label)
        report.check(
            '앱 손님(시계 +700초)',
            check.label,
            at !== undefined,
            at === undefined ? `${appearTimeoutSeconds}초 안에 나타나지 않음` : `${Math.round((at - startedAt) / MS_PER_SECOND)}초`,
        )
    })
}

const main = async () => {
    const isAppUp = report.check('준비', `앱 서버 ${options.base}`, await isServerReachable(options.base), '연결할 수 없음')
    const isApiUp = report.check(
        '준비',
        `목 API ${options.api}`,
        await isServerReachable(`${options.api}/api/health`),
        '연결할 수 없음(bun run mock-api)',
    )
    if (!isAppUp || !isApiUp) return

    await controlMock(options.api, '/__mock/reset')
    await checkApiBefore()
    await checkRootBefore()
    const countsBefore = await readCounts()

    await controlMock(options.api, `/__mock/clock?advance=${CLOCK_ADVANCE_SECONDS}`)
    await checkApiAfter(countsBefore)
    if (isAppearSkipped) report.skip('앱 손님(시계 +700초)', '공개 뒤 나타남', '--skip-appear')
    if (!isAppearSkipped) await waitForAppearance()

    await controlMock(options.api, '/__mock/reset')
    console.log('목 API 를 초기화했습니다. 앱의 ISR 캐시에는 공개된 46 이 최대 300초 남을 수 있습니다.')
}

await main()
await report.finish()
