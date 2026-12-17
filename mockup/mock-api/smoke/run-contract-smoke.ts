import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { z } from 'zod'
import { OWNER_USER_ID } from '@lib/constants'
import type { MockViewer } from '@lib/mock/variant.constant'
import { checkContract, checkErrorContract, localBody, rootBody, rootDataItems, type ContractTarget } from '../contract/contract-target'
import { loadRootSchemas } from '../contract/root-contract'
import { MOCK_API_ORIGIN, MOCK_FIXTURE_DIR, MOCK_VIEWER_COOKIE } from '../mock-api.constant'
import { MOCK_POST_ID } from '../seed/mock-seed.constant'

type SmokeStep = {
    label: string
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'OPTIONS'
    path: string
    viewer?: MockViewer
    body?: unknown
    form?: FormData
    headers?: Record<string, string>
    expectStatus?: number
    contract?: readonly ContractTarget[]
    expect?: (response: Response, json: unknown) => readonly string[]
}

type SmokeRecord = { label: string; method: string; path: string; viewer: string; status: number; elapsedMs: number; problems: readonly string[] }

const HTTP_OK = 200
const HTTP_ERROR_MIN = 400
const DELAY_PROBE_MS = 300
const CLOCK_ADVANCE_SECONDS = 700
const FUTURE_DAY_MS = 24 * 60 * 60 * 1000
const KST_OFFSET_MS = 9 * 60 * 60 * 1000
const MAX_FAIL_PRINT = 40
const UPLOAD_FIXTURE = 'seyanaprofile.png'
const THUMBNAIL_CACHE_CONTROL = 'public, max-age=3600'
const SMOKE_TAG = 'smoke'
const TAG_IDS_OVER_LIMIT = 51

const { values } = parseArgs({ options: { api: { type: 'string' } }, strict: true })
const api = z.url().default(MOCK_API_ORIGIN).parse(values.api)
const registry = await loadRootSchemas()
const records: SmokeRecord[] = []

const idSchema = z.object({ data: z.object({ postId: z.number(), revision: z.string(), status: z.string().optional() }) })
const revisionSchema = z.object({ data: z.object({ revision: z.string() }) })
const commentIdSchema = z.object({ data: z.object({ commentId: z.number() }) })
const messageIdSchema = z.object({ data: z.object({ id: z.string() }) })
const prepareSchema = z.object({ data: z.object({ assetId: z.string(), s3Key: z.string(), uploadToken: z.string(), uploadUrl: z.string() }) })
const commentListSchema = z.object({ data: z.object({ comments: z.array(z.object({ commentId: z.number(), comment: z.string() })) }) })
const imageListSchema = z.object({ data: z.object({ images: z.array(z.object({ id: z.string() })) }) })
const messagePageSchema = z.object({ data: z.object({ content: z.array(z.object({ id: z.string(), images: z.array(z.unknown()) })) }) })
const detailSchema = z.object({
    data: z.object({ post: z.object({ postId: z.number(), hasDraft: z.boolean() }), prev: z.unknown(), next: z.unknown() }),
})
const countsSchema = z.object({ data: z.object({ scheduled: z.number(), revising: z.number(), draft: z.number() }) })
const draftSaveSchema = z.object({ data: z.object({ target: z.enum(['post', 'draft']), revision: z.string() }) })
const discardSchema = z.object({ data: z.object({ discarded: z.boolean(), revision: z.string() }) })
const editorSchema = z.object({ data: z.object({ draft: z.object({ isStale: z.boolean() }).nullable(), revision: z.string() }) })
const errorCodeSchema = z.object({ error: z.object({ code: z.string() }) })
const siteLinksSchema = z.object({ data: z.object({ about: z.array(z.object({ href: z.string() })), tools: z.array(z.object({ id: z.number() })) }) })
const adminSiteLinksSchema = z.object({
    data: z.object({
        version: z.string(),
        about: z.array(z.object({ id: z.number(), label: z.string(), href: z.string(), icon: z.string(), isHide: z.boolean() })),
        tools: z.array(z.object({ id: z.number(), label: z.string(), href: z.string(), icon: z.string(), isHide: z.boolean() })),
    }),
})
const siteSettingsSchema = z.object({ data: z.object({ profile: z.object({ name: z.string() }).nullable(), about: z.array(z.unknown()) }) })
const adminSiteSettingsSchema = z.object({
    data: z.object({
        version: z.string(),
        profile: z.object({ name: z.string(), startedOn: z.string().nullable() }).nullable(),
        about: z.array(z.object({ id: z.number(), label: z.string(), href: z.string(), icon: z.string(), isHide: z.boolean() })),
        tools: z.array(z.object({ id: z.number(), label: z.string(), href: z.string(), icon: z.string(), isHide: z.boolean() })),
    }),
})
const tagNamesSchema = z.object({ data: z.object({ tags: z.array(z.object({ tag: z.string(), postCount: z.number() })) }) })

const readJson = (text: string): unknown => {
    if (!text) return undefined

    try {
        return JSON.parse(text)
    } catch {
        return text
    }
}

const toKstIso = (date: Date) => `${new Date(date.getTime() + KST_OFFSET_MS).toISOString().slice(0, -1)}+09:00`

const expectErrorCode = (code: string) => (_response: Response, json: unknown) => {
    const parsed = errorCodeSchema.safeParse(json)
    return parsed.success && parsed.data.error.code === code ? [] : [`error code ${parsed.success ? parsed.data.error.code : '-'} (expected ${code})`]
}

const expectThat = (message: string, isOk: boolean) => (isOk ? [] : [message])

const checkResponseContract = (status: number, contract: readonly ContractTarget[], json: unknown) =>
    status >= HTTP_ERROR_MIN ? checkErrorContract(registry, json) : checkContract(registry, contract, json)

const assertThat = (label: string, message: string, isOk: boolean) =>
    records.push({ label, method: '-', path: '-', viewer: '-', status: 0, elapsedMs: 0, problems: expectThat(message, isOk) })

const run = async (step: SmokeStep) => {
    const method = step.method ?? 'GET'
    const viewer = step.viewer ?? 'guest'
    const headers = new Headers({ Cookie: `${MOCK_VIEWER_COOKIE}=${viewer}`, ...step.headers })
    if (step.body !== undefined) headers.set('Content-Type', 'application/json')
    const startedAt = performance.now()
    const response = await fetch(`${api}${step.path}`, {
        method,
        headers,
        body: step.form ?? (step.body === undefined ? undefined : JSON.stringify(step.body)),
        redirect: 'manual',
    })
    const elapsedMs = Math.round(performance.now() - startedAt)
    const isJson = (response.headers.get('content-type') ?? '').includes('json')
    const json = isJson ? readJson(await response.text()) : undefined
    const expectStatus = step.expectStatus ?? HTTP_OK
    const flagged = response.headers.get('x-mock-contract-violation')
    const contractProblems = isJson ? checkResponseContract(response.status, step.contract ?? [], json) : []
    const problems = [
        ...expectThat(`status ${response.status} (expected ${expectStatus})`, response.status === expectStatus),
        ...(flagged ? [`server flagged contract violation: ${flagged}`] : []),
        ...contractProblems,
        ...(step.expect?.(response, json) ?? []),
    ]

    records.push({ label: step.label, method, path: step.path, viewer, status: response.status, elapsedMs, problems })

    return json
}

const pick = <Schema extends z.ZodType>(schema: Schema, json: unknown, label: string) => {
    const parsed = schema.safeParse(json)
    if (parsed.success) return parsed.data

    records.push({
        label: `${label} (값 꺼내기)`,
        method: '-',
        path: '-',
        viewer: '-',
        status: 0,
        elapsedMs: 0,
        problems: [z.prettifyError(parsed.error)],
    })
    return null
}

const fullList = [rootBody('postListApiSchema'), rootDataItems('postListItemFullSchema')]
const summaryList = [rootBody('postListApiSchema')]
const sessionContract = [rootBody('sessionSchema')]

await run({ label: 'reset', path: '/__mock/reset' })
await run({ label: 'health', path: '/api/health', contract: [localBody('health', z.object({ status: z.literal('ok'), timestamp: z.string() }))] })
await run({
    label: 'preflight',
    method: 'OPTIONS',
    path: '/api/blog/admin/posts/counts',
    headers: { 'Origin': 'http://localhost:3020', 'Access-Control-Request-Method': 'GET' },
    expectStatus: 204,
    expect: (response) => expectThat('CORS origin 반사 없음', response.headers.get('access-control-allow-origin') === 'http://localhost:3020'),
})

await run({ label: 'list full', path: '/api/blog/posts', contract: fullList })
await run({ label: 'list summary page 2', path: '/api/blog/posts?view=summary&limit=12&page=2', contract: summaryList })
await run({
    label: 'list filters',
    path: '/api/blog/posts?view=summary&keyword=%EC%BA%90%EC%8B%9C&categoryId=2&tagIds=3,7&tagMatch=all',
    contract: summaryList,
})
await run({ label: 'list notice', path: '/api/blog/posts?view=summary&isNotice=true', contract: summaryList })
await run({ label: 'list status ignored for guest', path: '/api/blog/posts?view=summary&status=draft', contract: summaryList })
await run({ label: 'list limit 101', path: '/api/blog/posts?limit=101', expectStatus: 400 })
await run({ label: 'list bad status', path: '/api/blog/posts?status=bogus', expectStatus: 400 })
await run({ label: 'feed', path: '/api/blog/posts/feed', contract: [rootBody('postFeedApiSchema')] })
await run({ label: 'feed limit', path: '/api/blog/posts/feed?limit=3', contract: [rootBody('postFeedApiSchema')] })
await run({ label: 'feed limit 0', path: '/api/blog/posts/feed?limit=0', expectStatus: 400 })

const detailContract = [rootBody('postDetailApiSchema')]
await run({ label: 'detail long', path: `/api/blog/posts/${MOCK_POST_ID.LONG}`, contract: detailContract })
await run({ label: 'detail first', path: `/api/blog/posts/${MOCK_POST_ID.FIRST}`, contract: detailContract })
await run({ label: 'detail latest', path: `/api/blog/posts/${MOCK_POST_ID.LATEST}`, contract: detailContract })
for (const postId of [MOCK_POST_ID.SCHEDULED, MOCK_POST_ID.DRAFT, MOCK_POST_ID.HIDDEN, MOCK_POST_ID.UNCATEGORIZED_DRAFT, MOCK_POST_ID.MISSING]) {
    await run({
        label: `detail ${postId} guest`,
        path: `/api/blog/posts/${postId}`,
        expectStatus: 404,
        expect: expectErrorCode('BLOG_POST_NOT_FOUND'),
    })
}
await run({ label: 'detail non-numeric', path: '/api/blog/posts/abc', expectStatus: 404, expect: expectErrorCode('BLOG_POST_NOT_FOUND') })
await run({
    label: 'thumbnail public',
    path: `/api/blog/posts/${MOCK_POST_ID.LONG}/thumbnail`,
    expect: (response) => [
        ...expectThat('image/png 아님', response.headers.get('content-type') === 'image/png'),
        ...expectThat('캐시 헤더가 public, max-age=3600 아님', response.headers.get('cache-control') === THUMBNAIL_CACHE_CONTROL),
    ],
})
await run({ label: 'thumbnail scheduled', path: `/api/blog/posts/${MOCK_POST_ID.SCHEDULED}/thumbnail`, expectStatus: 404 })

await run({ label: 'categories', path: '/api/blog/categories', contract: [rootBody('categoryListApiSchema')] })
await run({ label: 'tags', path: '/api/blog/tags', contract: [rootBody('tagListApiSchema')] })
await run({
    label: 'tools',
    path: '/api/blog/tools',
    contract: [localBody('siteToolList', z.object({ success: z.literal(true), data: z.object({ tools: z.array(z.object({ slug: z.string() })) }) }))],
})
const publicSiteLinks = pick(
    siteLinksSchema,
    await run({ label: 'site-links', path: '/api/blog/site-links', contract: [localBody('siteLinks', siteLinksSchema)] }),
    'site-links',
)
assertThat('site-links', 'about 4 · tools 7 이 아님', publicSiteLinks?.data.about.length === 4 && publicSiteLinks.data.tools.length === 7)
await run({ label: 'admin site-links guest', path: '/api/blog/admin/site-links', expectStatus: 401 })
await run({ label: 'admin site-links user', path: '/api/blog/admin/site-links', viewer: 'user', expectStatus: 403 })
const adminSiteLinks = pick(
    adminSiteLinksSchema,
    await run({
        label: 'admin site-links',
        path: '/api/blog/admin/site-links',
        viewer: 'admin',
        contract: [localBody('adminSiteLinks', adminSiteLinksSchema)],
    }),
    'admin site-links',
)
if (adminSiteLinks) {
    const { version, about, tools } = adminSiteLinks.data
    const toInput = ({ id, label, href, icon, isHide }: (typeof about)[number]) => ({ id, label, href, icon, isHide })
    const savedSiteLinks = pick(
        adminSiteLinksSchema,
        await run({
            label: 'admin site-links save',
            method: 'PUT',
            path: '/api/blog/admin/site-links',
            viewer: 'admin',
            body: {
                version,
                about: about.map(toInput).toReversed(),
                tools: [
                    ...tools.slice(1).map(toInput),
                    { id: null, label: '스모크 도구', href: 'https://smoke.example.com', icon: 'wrench', isHide: true },
                ],
            },
            contract: [localBody('adminSiteLinks', adminSiteLinksSchema)],
        }),
        'admin site-links save',
    )
    assertThat(
        'admin site-links save',
        '순서 · 삭제 · 추가가 반영되지 않음',
        savedSiteLinks?.data.about[0]?.id === about.at(-1)?.id &&
            savedSiteLinks?.data.tools.length === tools.length &&
            savedSiteLinks?.data.tools.at(-1)?.label === '스모크 도구' &&
            savedSiteLinks?.data.version !== version,
    )
    const hiddenPublic = pick(siteLinksSchema, await run({ label: 'site-links after save', path: '/api/blog/site-links' }), 'site-links after save')
    assertThat('site-links after save', '숨긴 새 도구가 공개 목록에 보임', hiddenPublic?.data.tools.length === tools.length - 1)
    await run({
        label: 'admin site-links stale version',
        method: 'PUT',
        path: '/api/blog/admin/site-links',
        viewer: 'admin',
        body: { version, about: [], tools: [] },
        expectStatus: 409,
        expect: expectErrorCode('BLOG_SITE_LINK_CONFLICT'),
    })
    await run({
        label: 'admin site-links unknown id',
        method: 'PUT',
        path: '/api/blog/admin/site-links',
        viewer: 'admin',
        body: {
            version: savedSiteLinks?.data.version ?? '',
            about: [{ id: 9999, label: '없음', href: 'https://a.example.com', icon: 'link', isHide: false }],
            tools: [],
        },
        expectStatus: 409,
        expect: expectErrorCode('BLOG_SITE_LINK_CONFLICT'),
    })
    await run({
        label: 'admin site-links mailto in tools',
        method: 'PUT',
        path: '/api/blog/admin/site-links',
        viewer: 'admin',
        body: {
            version: savedSiteLinks?.data.version ?? '',
            about: [],
            tools: [{ id: null, label: '메일', href: 'mailto:a@b.c', icon: 'mail', isHide: false }],
        },
        expectStatus: 400,
    })
    await run({
        label: 'admin site-links guest save',
        method: 'PUT',
        path: '/api/blog/admin/site-links',
        body: { version, about: [], tools: [] },
        expectStatus: 401,
    })
}
const SMOKE_PROFILE = {
    name: '스모크 이름',
    handle: '@smoke',
    roleLabel: 'Smoke Role',
    tagline: '스모크 소개',
    logBio: '',
    startedOn: null,
    location: '',
}
const publicSettings = pick(
    siteSettingsSchema,
    await run({ label: 'site-settings', path: '/api/blog/site-settings', contract: [rootBody('siteSettingsApiSchema')] }),
    'site-settings',
)
assertThat(
    'site-settings',
    '프로필 또는 링크 목록이 비어 있음',
    publicSettings?.data.profile !== null && (publicSettings?.data.about.length ?? 0) > 0,
)
await run({ label: 'admin site-settings guest', path: '/api/blog/admin/site-settings', expectStatus: 401 })
await run({ label: 'admin site-settings user', path: '/api/blog/admin/site-settings', viewer: 'user', expectStatus: 403 })
const adminSettings = pick(
    adminSiteSettingsSchema,
    await run({
        label: 'admin site-settings',
        path: '/api/blog/admin/site-settings',
        viewer: 'admin',
        contract: [rootBody('adminSiteSettingsApiSchema')],
    }),
    'admin site-settings',
)
if (adminSettings) {
    const { version, about, tools } = adminSettings.data
    const toInput = ({ id, label, href, icon, isHide }: (typeof about)[number]) => ({ id, label, href, icon, isHide })
    const linkInputs = { about: about.map(toInput), tools: tools.map(toInput) }
    const savedSettings = pick(
        adminSiteSettingsSchema,
        await run({
            label: 'admin site-settings save',
            method: 'PUT',
            path: '/api/blog/admin/site-settings',
            viewer: 'admin',
            body: { version, profile: SMOKE_PROFILE, ...linkInputs },
            contract: [rootBody('adminSiteSettingsApiSchema')],
        }),
        'admin site-settings save',
    )
    assertThat(
        'admin site-settings save',
        '프로필이 반영되지 않았거나 version 이 그대로임',
        savedSettings?.data.profile?.name === SMOKE_PROFILE.name &&
            savedSettings.data.profile.startedOn === null &&
            savedSettings.data.version !== version,
    )
    const publicAfterSave = pick(
        siteSettingsSchema,
        await run({ label: 'site-settings after save', path: '/api/blog/site-settings' }),
        'site-settings after save',
    )
    assertThat('site-settings after save', '공개 조회에 새 프로필이 없음', publicAfterSave?.data.profile?.name === SMOKE_PROFILE.name)
    await run({
        label: 'admin site-settings stale version',
        method: 'PUT',
        path: '/api/blog/admin/site-settings',
        viewer: 'admin',
        body: { version, profile: SMOKE_PROFILE, ...linkInputs },
        expectStatus: 409,
        expect: expectErrorCode('BLOG_SITE_LINK_CONFLICT'),
    })
    for (const [label, profile] of [
        ['empty name', { ...SMOKE_PROFILE, name: '  ' }],
        ['newline tagline', { ...SMOKE_PROFILE, tagline: '줄\n바꿈' }],
        ['impossible date', { ...SMOKE_PROFILE, startedOn: '2023-02-30' }],
    ] as const) {
        await run({
            label: `admin site-settings ${label}`,
            method: 'PUT',
            path: '/api/blog/admin/site-settings',
            viewer: 'admin',
            body: { version: savedSettings?.data.version ?? '', profile, ...linkInputs },
            expectStatus: 400,
        })
    }
    await run({
        label: 'admin site-settings guest save',
        method: 'PUT',
        path: '/api/blog/admin/site-settings',
        body: { version, profile: SMOKE_PROFILE, ...linkInputs },
        expectStatus: 401,
    })
}
await run({ label: 'comments guest', path: `/api/blog/comments?postId=${MOCK_POST_ID.LONG}`, contract: [rootBody('commentListApiSchema')] })
await run({ label: 'comments scheduled guest', path: `/api/blog/comments?postId=${MOCK_POST_ID.SCHEDULED}`, expectStatus: 404 })
await run({ label: 'comments draft guest', path: `/api/blog/comments?postId=${MOCK_POST_ID.DRAFT}`, expectStatus: 404 })
await run({
    label: 'comments scheduled admin',
    path: `/api/blog/comments?postId=${MOCK_POST_ID.SCHEDULED}`,
    viewer: 'admin',
    contract: [rootBody('commentListApiSchema')],
})
await run({ label: 'messages page 1', path: `/api/blog/messages/user/${OWNER_USER_ID}?page=1&size=10`, contract: [rootBody('messagePageApiSchema')] })
await run({ label: 'messages page 4', path: `/api/blog/messages/user/${OWNER_USER_ID}?page=4&size=10`, contract: [rootBody('messagePageApiSchema')] })
for (const viewer of ['guest', 'user', 'admin'] as const) {
    await run({ label: `session ${viewer}`, path: '/api/auth/get-session', viewer, contract: sessionContract })
}

for (const status of ['all', 'published', 'scheduled', 'draft', 'hidden', 'revising']) {
    await run({ label: `admin list ${status}`, path: `/api/blog/posts?view=summary&status=${status}`, viewer: 'admin', contract: summaryList })
}
await run({ label: 'admin list legacy flags', path: '/api/blog/posts?isPublished=false', viewer: 'admin', contract: fullList })
await run({ label: 'counts', path: '/api/blog/admin/posts/counts', viewer: 'admin', contract: [rootBody('adminPostCountsApiSchema')] })
await run({ label: 'counts guest', path: '/api/blog/admin/posts/counts', expectStatus: 401, expect: expectErrorCode('UNAUTHORIZED') })
await run({ label: 'counts user', path: '/api/blog/admin/posts/counts', viewer: 'user', expectStatus: 403, expect: expectErrorCode('FORBIDDEN') })
const editorContract = [rootBody('postEditorApiSchema')]
const staleEditor = await run({
    label: 'editor stale 39',
    path: `/api/blog/admin/posts/${MOCK_POST_ID.STALE_REVISING}`,
    viewer: 'admin',
    contract: editorContract,
})
assertThat('editor 39 isStale', '39 작업본이 isStale 이 아님', pick(editorSchema, staleEditor, 'editor 39')?.data.draft?.isStale === true)
for (const postId of [MOCK_POST_ID.REVISING, MOCK_POST_ID.SCHEDULED, MOCK_POST_ID.UNCATEGORIZED_DRAFT, MOCK_POST_ID.HIDDEN]) {
    await run({ label: `editor ${postId}`, path: `/api/blog/admin/posts/${postId}`, viewer: 'admin', contract: editorContract })
}
await run({ label: 'editor missing', path: `/api/blog/admin/posts/${MOCK_POST_ID.MISSING}`, viewer: 'admin', expectStatus: 404 })
await run({
    label: 'admin all posts',
    path: '/api/blog/admin/posts',
    viewer: 'admin',
    contract: [localBody('adminPostList', z.object({ success: z.literal(true), data: z.object({ posts: z.array(z.unknown()) }) }))],
})
const scheduledAdmin = await run({
    label: 'detail scheduled admin',
    path: `/api/blog/posts/${MOCK_POST_ID.SCHEDULED}`,
    viewer: 'admin',
    contract: detailContract,
})
const scheduledDetail = pick(detailSchema, scheduledAdmin, 'detail scheduled admin')
assertThat(
    'scheduled admin neighbours null',
    '비공개 글의 이웃이 null 이 아님',
    scheduledDetail?.data.prev === null && scheduledDetail.data.next === null,
)
await run({ label: 'images admin', path: '/api/blog/images', viewer: 'admin', contract: [rootBody('imageListApiSchema')] })
await run({ label: 'images guest', path: '/api/blog/images', expectStatus: 401 })

const mutation = [rootBody('postMutationApiSchema')]
const content = { title: '스모크 글', description: '스모크 본문', categoryId: 2, tagIds: [3, 999], isNotice: false, isHide: false, isComment: true }
const created = pick(
    idSchema,
    await run({ label: 'create draft', method: 'POST', path: '/api/blog/posts', viewer: 'admin', body: {}, contract: mutation }),
    'create',
)
const postId = created?.data.postId ?? 0
const postPath = `/api/blog/posts/${postId}`
const savedInPlace = pick(
    draftSaveSchema,
    await run({
        label: 'save draft in place',
        method: 'PUT',
        path: `${postPath}/draft`,
        viewer: 'admin',
        body: { ...content, categoryId: null, revision: created?.data.revision ?? '' },
        contract: [rootBody('postDraftSaveApiSchema')],
    }),
    'save in place',
)
assertThat('save target post', '초안 저장이 본행(post)에 가지 않음', savedInPlace?.data.target === 'post')
await run({
    label: 'save draft conflict',
    method: 'PUT',
    path: `${postPath}/draft`,
    viewer: 'admin',
    body: { ...content, revision: created?.data.revision ?? '' },
    expectStatus: 409,
    expect: expectErrorCode('BLOG_POST_CONFLICT'),
})
const forced = pick(
    revisionSchema,
    await run({
        label: 'save draft force',
        method: 'PUT',
        path: `${postPath}/draft`,
        viewer: 'admin',
        body: { ...content, revision: 'stale', force: true },
        contract: [rootBody('postDraftSaveApiSchema')],
    }),
    'force',
)
await run({
    label: 'publish invalid',
    method: 'POST',
    path: `${postPath}/publish`,
    viewer: 'admin',
    body: { content: { ...content, categoryId: null }, revision: forced?.data.revision ?? '' },
    expectStatus: 400,
    expect: expectErrorCode('VALIDATION_ERROR'),
})
const scheduled = pick(
    idSchema,
    await run({
        label: 'publish scheduled',
        method: 'POST',
        path: `${postPath}/publish`,
        viewer: 'admin',
        body: { content, publishedAt: toKstIso(new Date(Date.now() + FUTURE_DAY_MS)), revision: forced?.data.revision ?? '' },
        contract: [rootBody('postPublishApiSchema')],
    }),
    'schedule',
)
await run({
    label: 'scheduled draft conflict first',
    method: 'PUT',
    path: `${postPath}/draft`,
    viewer: 'admin',
    body: { ...content, description: '', revision: 'stale' },
    expectStatus: 409,
    expect: expectErrorCode('BLOG_POST_CONFLICT'),
})
await run({
    label: 'scheduled draft strict',
    method: 'PUT',
    path: `${postPath}/draft`,
    viewer: 'admin',
    body: { ...content, description: '', revision: scheduled?.data.revision ?? '' },
    expectStatus: 400,
    expect: expectErrorCode('VALIDATION_ERROR'),
})
await run({
    label: 'update tagIds over limit',
    method: 'PUT',
    path: postPath,
    viewer: 'admin',
    body: { tagIds: Array.from({ length: TAG_IDS_OVER_LIMIT }, (_, index) => index + 1) },
    expectStatus: 400,
})
const publishedNow = pick(
    idSchema,
    await run({
        label: 'publish now',
        method: 'POST',
        path: `${postPath}/publish`,
        viewer: 'admin',
        body: { content, publishedAt: null, revision: scheduled?.data.revision ?? '' },
        contract: [rootBody('postPublishApiSchema')],
    }),
    'publish now',
)
assertThat(
    'publish statuses',
    `예약 ${scheduled?.data.status} · 지금 발행 ${publishedNow?.data.status}`,
    scheduled?.data.status === 'scheduled' && publishedNow?.data.status === 'published',
)
await run({
    label: 'publish future on published',
    method: 'POST',
    path: `${postPath}/publish`,
    viewer: 'admin',
    body: { content, publishedAt: toKstIso(new Date(Date.now() + FUTURE_DAY_MS)), revision: publishedNow?.data.revision ?? '' },
    expectStatus: 400,
})
const workingCopy = pick(
    draftSaveSchema,
    await run({
        label: 'save working copy',
        method: 'PUT',
        path: `${postPath}/draft`,
        viewer: 'admin',
        body: { ...content, title: '스모크 글 작업본', revision: publishedNow?.data.revision ?? '' },
        contract: [rootBody('postDraftSaveApiSchema')],
    }),
    'working copy',
)
const discarded = pick(
    discardSchema,
    await run({ label: 'discard', method: 'DELETE', path: `${postPath}/draft`, viewer: 'admin', contract: [rootBody('postDraftDiscardApiSchema')] }),
    'discard',
)
const discardedAgain = pick(
    discardSchema,
    await run({
        label: 'discard again',
        method: 'DELETE',
        path: `${postPath}/draft`,
        viewer: 'admin',
        contract: [rootBody('postDraftDiscardApiSchema')],
    }),
    'discard again',
)
assertThat(
    'working copy flow',
    `작업본 target ${workingCopy?.data.target}, 버리기 ${discarded?.data.discarded} → ${discardedAgain?.data.discarded}`,
    workingCopy?.data.target === 'draft' && discarded?.data.discarded === true && discardedAgain?.data.discarded === false,
)
const unpublished = pick(
    revisionSchema,
    await run({
        label: 'unpublish',
        method: 'POST',
        path: `${postPath}/unpublish`,
        viewer: 'admin',
        body: { content, revision: discardedAgain?.data.revision ?? '' },
        contract: [rootBody('postUnpublishApiSchema')],
    }),
    'unpublish',
)
await run({
    label: 'flag toggle',
    method: 'PUT',
    path: postPath,
    viewer: 'admin',
    body: { isNotice: true, revision: unpublished?.data.revision ?? '' },
    contract: mutation,
})
await run({
    label: 'admin hide toggle',
    method: 'PATCH',
    path: `/api/blog/admin/posts/${postId}`,
    viewer: 'admin',
    body: { isHide: true },
    contract: mutation,
})
await run({
    label: 'delete post',
    method: 'DELETE',
    path: `/api/blog/admin/posts/${postId}`,
    viewer: 'admin',
    contract: [rootBody('postDeleteApiSchema')],
})
await run({ label: 'delete post again', method: 'DELETE', path: `/api/blog/admin/posts/${postId}`, viewer: 'admin', expectStatus: 404 })
await run({
    label: 'create published',
    method: 'POST',
    path: '/api/blog/posts',
    viewer: 'admin',
    body: { ...content, isPublished: true },
    contract: mutation,
})
await run({ label: 'create guest', method: 'POST', path: '/api/blog/posts', body: {}, expectStatus: 401 })
await run({ label: 'create user', method: 'POST', path: '/api/blog/posts', viewer: 'user', body: {}, expectStatus: 403 })
await run({
    label: 'create unknown category',
    method: 'POST',
    path: '/api/blog/posts',
    viewer: 'admin',
    body: { categoryId: 999 },
    expectStatus: 404,
    expect: expectErrorCode('BLOG_CATEGORY_NOT_FOUND'),
})
await run({ label: 'create malformed json', method: 'POST', path: '/api/blog/posts', viewer: 'admin', body: 'not-json', expectStatus: 400 })

const commentPath = `/api/blog/comments?postId=${MOCK_POST_ID.LONG}`
const secret = '스모크 비밀 댓글'
const createdComment = pick(
    commentIdSchema,
    await run({
        label: 'comment create',
        method: 'POST',
        path: '/api/blog/comments',
        viewer: 'user',
        body: { postId: MOCK_POST_ID.LONG, comment: secret, isHide: true },
        contract: [rootBody('commentCreateApiSchema')],
    }),
    'comment create',
)
const commentId = createdComment?.data.commentId ?? 0
const findComment = (json: unknown) =>
    pick(commentListSchema, json, 'comments')?.data.comments.find((comment) => comment.commentId === commentId)?.comment
await run({
    label: 'comments masked for guest',
    path: commentPath,
    contract: [rootBody('commentListApiSchema')],
    expect: (_response, json) => expectThat('손님에게 비밀 댓글 원문이 보임', findComment(json) === ''),
})
await run({
    label: 'comments original for author',
    path: commentPath,
    viewer: 'user',
    contract: [rootBody('commentListApiSchema')],
    expect: (_response, json) => expectThat('작성자에게 원문이 안 보임', findComment(json) === secret),
})
await run({
    label: 'comment update',
    method: 'PATCH',
    path: `/api/blog/comments/${commentId}`,
    viewer: 'user',
    body: { comment: '고친 댓글' },
    contract: [rootBody('commentMutationApiSchema')],
})
await run({
    label: 'hide comment post',
    method: 'PATCH',
    path: `/api/blog/admin/posts/${MOCK_POST_ID.LONG}`,
    viewer: 'admin',
    body: { isHide: true },
})
await run({
    label: 'comment update on hidden post',
    method: 'PATCH',
    path: `/api/blog/comments/${commentId}`,
    viewer: 'user',
    body: { comment: 'x' },
    expectStatus: 404,
    expect: expectErrorCode('BLOG_COMMENT_NOT_FOUND'),
})
await run({
    label: 'comment delete on hidden post',
    method: 'DELETE',
    path: `/api/blog/comments/${commentId}`,
    viewer: 'user',
    expectStatus: 404,
    expect: expectErrorCode('BLOG_COMMENT_NOT_FOUND'),
})
await run({
    label: 'unhide comment post',
    method: 'PATCH',
    path: `/api/blog/admin/posts/${MOCK_POST_ID.LONG}`,
    viewer: 'admin',
    body: { isHide: false },
})
await run({ label: 'comment update guest', method: 'PATCH', path: `/api/blog/comments/${commentId}`, body: { comment: 'x' }, expectStatus: 401 })
await run({
    label: 'comment update not owner',
    method: 'PATCH',
    path: `/api/blog/comments/${commentId}`,
    viewer: 'admin',
    body: { comment: 'x' },
    expectStatus: 404,
})
await run({
    label: 'admin comment hide',
    method: 'PATCH',
    path: `/api/blog/admin/comments/${commentId}`,
    viewer: 'admin',
    body: { isHide: false },
    contract: [rootBody('adminCommentHideApiSchema')],
})
await run({
    label: 'comment on closed post',
    method: 'POST',
    path: '/api/blog/comments',
    viewer: 'user',
    body: { postId: MOCK_POST_ID.COMMENT_CLOSED, comment: 'x', isHide: false },
    expectStatus: 403,
})
await run({
    label: 'comment on scheduled post',
    method: 'POST',
    path: '/api/blog/comments',
    viewer: 'user',
    body: { postId: MOCK_POST_ID.SCHEDULED, comment: 'x', isHide: false },
    expectStatus: 404,
})
await run({
    label: 'comment delete',
    method: 'DELETE',
    path: `/api/blog/comments/${commentId}`,
    viewer: 'user',
    contract: [rootBody('commentMutationApiSchema')],
})
await run({
    label: 'admin comment delete',
    method: 'DELETE',
    path: '/api/blog/admin/comments/1',
    viewer: 'admin',
    contract: [rootBody('adminCommentDeleteApiSchema')],
})

await run({
    label: 'category create',
    method: 'POST',
    path: '/api/blog/categories',
    viewer: 'admin',
    body: { category: '스모크' },
    contract: [rootBody('categoryCreateApiSchema')],
})
await run({
    label: 'tag create',
    method: 'POST',
    path: '/api/blog/tags',
    viewer: 'admin',
    body: { tag: SMOKE_TAG },
    contract: [rootBody('tagCreateApiSchema')],
})
const hasSmokeTag = (json: unknown) => pick(tagNamesSchema, json, 'tag names')?.data.tags.some((tag) => tag.tag === SMOKE_TAG) ?? false
await run({
    label: 'tags guest hides empty',
    path: '/api/blog/tags',
    expect: (_response, json) => [
        ...expectThat('글 없는 태그가 손님에게 보임', !hasSmokeTag(json)),
        ...expectThat(
            'postCount 0 태그가 손님에게 보임',
            pick(tagNamesSchema, json, 'tags guest')?.data.tags.every((tag) => tag.postCount > 0) ?? false,
        ),
    ],
})
await run({
    label: 'tags admin includes empty',
    path: '/api/blog/tags',
    viewer: 'admin',
    expect: (_response, json) => expectThat('글 없는 태그가 admin 에게 안 보임', hasSmokeTag(json)),
})
await run({ label: 'tag create guest', method: 'POST', path: '/api/blog/tags', body: { tag: 'x' }, expectStatus: 401 })

const prepared = pick(
    prepareSchema,
    await run({
        label: 'image prepare',
        method: 'POST',
        path: '/api/blog/images/prepare',
        viewer: 'admin',
        contract: [rootBody('imagePrepareApiSchema')],
    }),
    'prepare',
)
const uploadForm = new FormData()
uploadForm.append('file', new File([await readFile(join(MOCK_FIXTURE_DIR, UPLOAD_FIXTURE))], UPLOAD_FIXTURE, { type: 'image/png' }))
uploadForm.append('assetId', prepared?.data.assetId ?? '')
uploadForm.append('s3Key', prepared?.data.s3Key ?? '')
uploadForm.append('uploadToken', prepared?.data.uploadToken ?? '')
await run({
    label: 'image upload server',
    method: 'POST',
    path: new URL(prepared?.data.uploadUrl ?? `${api}/__mock/upload`).pathname,
    form: uploadForm,
    contract: [rootBody('imageUploadServerResultSchema')],
})
const assetId = prepared?.data.assetId ?? ''
await run({
    label: 'image list has upload',
    path: '/api/blog/images',
    viewer: 'admin',
    contract: [rootBody('imageListApiSchema')],
    expect: (_response, json) =>
        expectThat('올린 이미지가 목록에 없음', pick(imageListSchema, json, 'images')?.data.images.some((image) => image.id === assetId) === true),
})
const message = pick(
    messageIdSchema,
    await run({
        label: 'message create',
        method: 'POST',
        path: '/api/blog/messages',
        viewer: 'admin',
        body: { body: '스모크 로그', imageIds: [assetId] },
        contract: [rootBody('messageCreateApiSchema')],
    }),
    'message',
)
await run({
    label: 'message on page 1',
    path: `/api/blog/messages/user/${OWNER_USER_ID}?page=1&size=10`,
    contract: [rootBody('messagePageApiSchema')],
    expect: (_response, json) => {
        const first = pick(messagePageSchema, json, 'messages')?.data.content[0]
        return expectThat('새 로그가 첫 줄에 이미지와 함께 없음', first !== undefined && first.id === message?.data.id && first.images.length === 1)
    },
})
await run({
    label: 'message create user',
    method: 'POST',
    path: '/api/blog/messages',
    viewer: 'user',
    body: { body: 'x', imageIds: [] },
    expectStatus: 403,
})
await run({
    label: 'message delete',
    method: 'DELETE',
    path: `/api/blog/messages/${message?.data.id ?? ''}`,
    viewer: 'admin',
    contract: [rootBody('messageDeleteApiSchema')],
})
await run({
    label: 'image delete',
    method: 'DELETE',
    path: '/api/blog/images/00000000-0000-4000-9000-000000000001',
    viewer: 'admin',
    contract: [rootBody('imageDeleteApiSchema')],
})
await run({
    label: 'fixture raster',
    path: '/fixtures/gallery/isr-flow.webp',
    expect: (response) => expectThat('webp 아님', response.headers.get('content-type') === 'image/webp'),
})
await run({ label: 'uploaded file served', path: new URL(`${api}/fixtures/uploads/${assetId}.png`).pathname })

await run({
    label: 'sign in social',
    method: 'POST',
    path: '/api/auth/sign-in/social',
    body: { provider: 'github', callbackURL: 'http://localhost:3020/' },
    contract: [localBody('signIn', z.object({ url: z.string(), redirect: z.literal(true) }))],
    expect: (response) =>
        expectThat(
            'mock_viewer=user 쿠키 없음',
            response.headers.getSetCookie().some((cookie) => cookie.startsWith(`${MOCK_VIEWER_COOKIE}=user`)),
        ),
})
await run({
    label: 'sign out',
    method: 'POST',
    path: '/api/auth/sign-out',
    viewer: 'user',
    contract: [localBody('signOut', z.object({ success: z.literal(true) }))],
    expect: (response) =>
        expectThat(
            '쿠키 삭제 없음',
            response.headers.getSetCookie().some((cookie) => cookie.includes('Max-Age=0')),
        ),
})
await run({
    label: 'viewer redirect',
    path: '/__mock/viewer?as=admin&next=/article',
    expectStatus: 302,
    expect: (response) => expectThat('Location 이 앱 주소가 아님', (response.headers.get('location') ?? '').endsWith('/article')),
})

await run({ label: 'fault delay', path: `/__mock/fail?path=/api/blog/tags&delay=${DELAY_PROBE_MS}&times=1` })
const startedDelay = performance.now()
await run({ label: 'tags delayed', path: '/api/blog/tags', contract: [rootBody('tagListApiSchema')] })
assertThat('delay applied', '지연이 적용되지 않음', performance.now() - startedDelay >= DELAY_PROBE_MS)
await run({ label: 'fault error', path: '/__mock/fail?path=/api/blog/posts/*&status=503&times=1' })
await run({ label: 'detail faulted', path: `/api/blog/posts/${MOCK_POST_ID.LONG}`, expectStatus: 503 })
await run({ label: 'detail after fault', path: `/api/blog/posts/${MOCK_POST_ID.LONG}`, contract: detailContract })

await run({ label: 'clock advance', path: `/__mock/clock?advance=${CLOCK_ADVANCE_SECONDS}` })
await run({ label: 'scheduled visible after clock', path: `/api/blog/posts/${MOCK_POST_ID.SCHEDULED}`, contract: detailContract })
await run({
    label: 'counts after clock',
    path: '/api/blog/admin/posts/counts',
    viewer: 'admin',
    contract: [rootBody('adminPostCountsApiSchema')],
    expect: (_response, json) => expectThat('시계 뒤에도 예약 글이 남음', pick(countsSchema, json, 'counts')?.data.scheduled === 0),
})
await run({ label: 'reset end', path: '/__mock/reset' })

const failed = records.filter((record) => record.problems.length > 0)
records.forEach((record) =>
    console.log(
        `${record.problems.length === 0 ? 'ok  ' : 'FAIL'}  ${record.method.padEnd(7)} ${String(record.status).padEnd(3)} ${record.viewer.padEnd(5)} ${record.label}`,
    ),
)
failed.slice(0, MAX_FAIL_PRINT).forEach((record) => {
    console.log(`FAIL ${record.label} (${record.method} ${record.path})`)
    record.problems.forEach((problem) => console.log(`    ${problem.replaceAll('\n', '\n    ')}`))
})
console.log(`contract smoke: ${records.length} checks, ${failed.length} failed, root schemas ${registry.size}`)
process.exitCode = failed.length > 0 ? 1 : 0
