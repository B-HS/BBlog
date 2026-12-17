import { parseArgs } from 'node:util'
import { COMMENT_FIXTURES } from '../../entities/comment.fixture'
import { MESSAGE_FIXTURES } from '../../entities/message-all.fixture'
import { POST_FIXTURES } from '../../entities/post.fixture'
import { MOCK_POST_ID, MOCK_REVISING_DRAFT } from '../../mock-api/seed/mock-seed.constant'
import {
    findLinkHref,
    findMetaContent,
    hasJsonLdType,
    readHead,
    readJsonLd,
    readLinkTags,
    readMetaTags,
    readPngSize,
    readTitle,
} from './html-inspect'
import {
    containsText,
    controlMock,
    createQaReport,
    isServerReachable,
    QA_OPTION_DEFINITIONS,
    qaOptionsSchema,
    requestPage,
    type QaReport,
} from './qa-common'
import type { MockViewer } from '../../lib/mock/variant.constant'

type RobotsExpectation = 'index' | 'noindex, follow' | 'noindex, nofollow'

type MetaExpectation = {
    title?: string
    canonicalPath?: string
    robots?: RobotsExpectation
    ogType?: string
    ogImageIncludes?: string
    requiredMeta?: readonly string[]
    markdownAlternate?: string
}

type HttpCase = {
    path: string
    viewer?: MockViewer
    status: number
    render?: 'isr' | 'dynamic'
    meta?: MetaExpectation
    jsonLd?: Readonly<Record<string, readonly string[]>>
    texts?: readonly string[]
    absentTexts?: readonly string[]
    contentType?: string
    location?: string
    pngSize?: { width: number; height: number }
    headers?: Readonly<Record<string, string>>
}

const SITE_NAME = 'Hyunseok Blog'
const ISR_CACHE_CONTROL_PARTS = ['s-maxage=300', 'stale-while-revalidate']
const DYNAMIC_CACHE_CONTROL_PART = 'no-store'
const HTML_CONTENT_TYPE = 'text/html'
const STREAMING_TEMPLATE_MARKER = '<template id="B:'
const BOT_USER_AGENTS = ['GPTBot/1.0', 'Twitterbot/1.0']
const OG_REQUIRED = ['og:title', 'og:description', 'og:url', 'og:site_name', 'og:image', 'og:type']
const TWITTER_REQUIRED = ['twitter:card', 'twitter:title', 'twitter:image']
const TEXT_FRAGMENT_LENGTH = 30
const OG_VARIANT_SIZE = {
    card: { width: 1200, height: 630 },
    wide: { width: 1200, height: 675 },
    standard: { width: 1200, height: 900 },
    square: { width: 1200, height: 1200 },
}

const { values } = parseArgs({ options: { ...QA_OPTION_DEFINITIONS, 'skip-cache': { type: 'boolean' } }, strict: true })
const options = qaOptionsSchema.parse(values)
const isCacheSkipped = values['skip-cache'] ?? false
const report = createQaReport('qa-http', options.out)

const findPostTitle = (postId: number) => POST_FIXTURES.find((post) => post.postId === postId)?.title ?? `post ${postId}`
const firstSentence = (markdown: string) => markdown.split('.')[0]?.trim() ?? markdown
const longPost = POST_FIXTURES.find((post) => post.postId === MOCK_POST_ID.LONG)
const longComments = COMMENT_FIXTURES.filter((comment) => comment.postId === MOCK_POST_ID.LONG)
const openComment = longComments.find((comment) => !comment.isHide)?.comment.slice(0, TEXT_FRAGMENT_LENGTH) ?? ''
const secretComment = longComments.find((comment) => comment.isHide)?.comment.slice(0, TEXT_FRAGMENT_LENGTH) ?? ''
const latestLog = MESSAGE_FIXTURES[0]?.body.split('\n')[0] ?? ''
const siteOrigin = new URL(options.base).origin

const CASES: readonly HttpCase[] = [
    {
        path: '/',
        status: 200,
        render: 'isr',
        meta: {
            title: SITE_NAME,
            canonicalPath: '/',
            robots: 'index',
            ogImageIncludes: '/og/site?v=',
            requiredMeta: ['description', ...OG_REQUIRED, ...TWITTER_REQUIRED],
        },
        jsonLd: { WebSite: ['name', 'url', 'alternateName'], Person: ['name', 'url', 'jobTitle'], Blog: ['publisher', 'blogPost'] },
        texts: [findPostTitle(MOCK_POST_ID.LATEST), findPostTitle(MOCK_POST_ID.NOTICE_REDESIGN)],
    },
    {
        path: '/article',
        status: 200,
        render: 'dynamic',
        meta: { title: `글 | ${SITE_NAME}`, canonicalPath: '/article', robots: 'index', requiredMeta: ['description', ...OG_REQUIRED] },
        jsonLd: { CollectionPage: ['isPartOf', 'mainEntity'], BreadcrumbList: ['itemListElement'], WebSite: ['name'] },
        texts: [findPostTitle(MOCK_POST_ID.LATEST)],
    },
    {
        path: '/article?categoryId=2',
        status: 200,
        render: 'dynamic',
        meta: { title: `Next.js 글 | ${SITE_NAME}`, canonicalPath: '/article?categoryId=2', robots: 'index' },
    },
    {
        path: '/article?page=2',
        status: 200,
        render: 'dynamic',
        meta: { title: `글 - 2쪽 | ${SITE_NAME}`, canonicalPath: '/article?page=2', robots: 'index' },
    },
    { path: '/article?keyword=%EC%BA%90%EC%8B%9C', status: 200, render: 'dynamic', meta: { robots: 'noindex, follow' } },
    { path: '/article?tagIds=3', status: 200, render: 'dynamic', meta: { robots: 'noindex, follow' } },
    { path: '/article?notice=true', status: 200, render: 'dynamic', meta: { robots: 'noindex, follow' } },
    {
        path: `/article/${MOCK_POST_ID.LONG}`,
        status: 200,
        render: 'isr',
        meta: {
            title: `${findPostTitle(MOCK_POST_ID.LONG)} | ${SITE_NAME}`,
            canonicalPath: `/article/${MOCK_POST_ID.LONG}`,
            robots: 'index',
            ogType: 'article',
            ogImageIncludes: `/og/article/${MOCK_POST_ID.LONG}/card?v=`,
            requiredMeta: ['description', 'article:published_time', 'article:modified_time', ...OG_REQUIRED, ...TWITTER_REQUIRED, 'og:image:alt'],
            markdownAlternate: `/article/${MOCK_POST_ID.LONG}.md`,
        },
        jsonLd: {
            BlogPosting: [
                'headline',
                'description',
                'datePublished',
                'dateModified',
                'author',
                'publisher',
                'image',
                'mainEntityOfPage',
                'commentCount',
            ],
            BreadcrumbList: ['itemListElement'],
            Person: ['name'],
            WebSite: ['name'],
        },
        texts: [firstSentence(longPost?.description ?? ''), openComment],
        absentTexts: [secretComment, MOCK_REVISING_DRAFT.marker],
    },
    { path: `/article/${MOCK_POST_ID.DRAFT}`, status: 404, meta: { robots: 'noindex, follow' } },
    { path: `/article/${MOCK_POST_ID.SCHEDULED}`, status: 404 },
    { path: `/article/${MOCK_POST_ID.HIDDEN}`, status: 404 },
    { path: `/article/${MOCK_POST_ID.MISSING}`, status: 404 },
    { path: '/article/abc', status: 404 },
    {
        path: '/log',
        status: 200,
        render: 'isr',
        meta: {
            title: `로그 | ${SITE_NAME}`,
            canonicalPath: '/log',
            robots: 'index',
            ogImageIncludes: '/og/site?v=',
            requiredMeta: ['description', ...OG_REQUIRED],
        },
        jsonLd: { CollectionPage: ['hasPart'], Person: ['name'], WebSite: ['name'] },
        texts: [latestLog],
    },
    { path: '/log/page/1', status: 308, location: '/log' },
    { path: '/log/page/2', status: 200, render: 'isr', meta: { title: `로그 - 2쪽 | ${SITE_NAME}`, canonicalPath: '/log/page/2', robots: 'index' } },
    { path: '/log/page/99', status: 404 },
    { path: '/login', status: 200, render: 'dynamic', meta: { title: `로그인 | ${SITE_NAME}`, robots: 'noindex, nofollow' } },
    { path: '/write', status: 404 },
    { path: '/write', viewer: 'user', status: 404 },
    { path: '/write', viewer: 'admin', status: 200, render: 'dynamic', meta: { robots: 'noindex, nofollow' } },
    { path: '/settings', status: 404 },
    { path: '/settings', viewer: 'admin', status: 200, render: 'dynamic', meta: { robots: 'noindex, nofollow' } },
    { path: `/edit/${MOCK_POST_ID.LONG}`, status: 404 },
    { path: `/edit/${MOCK_POST_ID.FIRST}`, viewer: 'user', status: 404 },
    { path: `/edit/${MOCK_POST_ID.LONG}`, viewer: 'admin', status: 200, render: 'dynamic', meta: { robots: 'noindex, nofollow' } },
    { path: `/preview/${MOCK_POST_ID.DRAFT}`, status: 404 },
    {
        path: `/preview/${MOCK_POST_ID.DRAFT}`,
        viewer: 'admin',
        status: 200,
        render: 'dynamic',
        meta: { robots: 'noindex, nofollow' },
        texts: [findPostTitle(MOCK_POST_ID.DRAFT)],
    },
    { path: '/does-not-exist', status: 404 },
    {
        path: '/sitemap.xml',
        status: 200,
        contentType: 'application/xml',
        texts: [`/article/${MOCK_POST_ID.LONG}`, '/log'],
        absentTexts: [MOCK_POST_ID.DRAFT, MOCK_POST_ID.HIDDEN, MOCK_POST_ID.SCHEDULED, MOCK_POST_ID.UNCATEGORIZED_DRAFT].map(
            (postId) => `/article/${postId}<`,
        ),
    },
    { path: '/robots.txt', status: 200, contentType: 'text/plain', texts: ['Sitemap:', 'Disallow: /api/'] },
    { path: '/feed.xml', status: 200, contentType: 'application/rss+xml', texts: [findPostTitle(MOCK_POST_ID.LATEST), '<lastBuildDate>'] },
    { path: '/llms.txt', status: 200, contentType: 'text/plain', texts: [`# ${SITE_NAME}`, `/article/${MOCK_POST_ID.LONG}`] },
    {
        path: `/article/${MOCK_POST_ID.LONG}.md`,
        status: 200,
        contentType: 'text/markdown',
        texts: [findPostTitle(MOCK_POST_ID.LONG)],
        headers: { 'x-robots-tag': 'noindex', 'link': `/article/${MOCK_POST_ID.LONG}>; rel="canonical"` },
    },
    { path: `/article/${MOCK_POST_ID.SCHEDULED}.md`, status: 404 },
    { path: '/og/site', status: 200, contentType: 'image/png', pngSize: OG_VARIANT_SIZE.card },
    ...Object.entries(OG_VARIANT_SIZE).map(([variant, size]) => ({
        path: `/og/article/${MOCK_POST_ID.LONG}/${variant}`,
        status: 200,
        contentType: 'image/png',
        pngSize: size,
    })),
    { path: `/og/article/${MOCK_POST_ID.LONG}/bogus`, status: 404 },
    { path: `/og/article/${MOCK_POST_ID.SCHEDULED}/card`, status: 404 },
]

const checkRobots = (group: string, robots: string | null, expected: RobotsExpectation) => {
    const value = (robots ?? '').toLowerCase()
    const isOk = {
        'index': !value.includes('noindex'),
        'noindex, follow': value.includes('noindex') && !value.includes('nofollow'),
        'noindex, nofollow': value.includes('noindex') && value.includes('nofollow'),
    }[expected]

    report.check(group, `robots ${expected}`, isOk, `robots=${robots ?? '(없음)'}`)
}

const checkMeta = (group: string, html: string, meta: MetaExpectation) => {
    const head = readHead(html)
    const metaTags = readMetaTags(head)
    const linkTags = readLinkTags(head)
    const title = readTitle(head)

    if (meta.title !== undefined) report.check(group, 'title', title === meta.title, `title=${title ?? '(없음)'}, 기대 ${meta.title}`)
    if (meta.canonicalPath !== undefined) {
        const canonical = findLinkHref(linkTags, 'canonical')
        const expectedCanonical = new URL(meta.canonicalPath, siteOrigin).href
        const isCanonical = canonical !== null && URL.parse(canonical)?.href === expectedCanonical
        report.check(group, 'canonical', isCanonical, `canonical=${canonical ?? '(없음)'}, 기대 ${expectedCanonical}`)
    }
    if (meta.robots) checkRobots(group, findMetaContent(metaTags, 'robots'), meta.robots)
    if (meta.ogType)
        report.check(group, 'og:type', findMetaContent(metaTags, 'og:type') === meta.ogType, `og:type=${findMetaContent(metaTags, 'og:type')}`)
    if (meta.ogImageIncludes) {
        const image = findMetaContent(metaTags, 'og:image') ?? ''
        report.check(group, 'og:image 버전 주소', image.includes(meta.ogImageIncludes), `og:image=${image || '(없음)'}`)
    }
    if (meta.markdownAlternate) {
        const alternate = findLinkHref(linkTags, 'alternate', 'text/markdown') ?? ''
        report.check(group, 'markdown alternate', alternate.endsWith(meta.markdownAlternate), `alternate=${alternate || '(없음)'}`)
    }
    const missingMeta = (meta.requiredMeta ?? []).filter((key) => !findMetaContent(metaTags, key))
    if (meta.requiredMeta) report.check(group, '<head> 필수 메타', missingMeta.length === 0, `없음: ${missingMeta.join(', ')}`)
}

const checkJsonLd = (group: string, html: string, expected: Readonly<Record<string, readonly string[]>>) => {
    const blocks = readJsonLd(html)
    const nodes = blocks.flatMap((block) => block.nodes)
    const parseErrors = blocks.flatMap((block) => (block.error ? [block.error] : []))

    report.check(group, 'JSON-LD 파싱', blocks.length > 0 && parseErrors.length === 0, blocks.length === 0 ? 'JSON-LD 없음' : parseErrors.join('; '))
    Object.entries(expected).forEach(([type, properties]) => {
        const node = nodes.find((item) => hasJsonLdType(item, type))
        const missing = node ? properties.filter((property) => node[property] === undefined) : properties
        report.check(
            group,
            `JSON-LD ${type}`,
            node !== undefined && missing.length === 0,
            node ? `빠진 속성: ${missing.join(', ')}` : `${type} 노드 없음`,
        )
    })
}

const checkCacheHeaders = async (group: string, testCase: HttpCase, headers: Headers) => {
    const cacheControl = headers.get('cache-control') ?? ''
    if (testCase.render === 'dynamic') {
        report.check(group, 'cache-control 동적', cacheControl.includes(DYNAMIC_CACHE_CONTROL_PART), `cache-control=${cacheControl || '(없음)'}`)
        return
    }
    if (isCacheSkipped) {
        report.skip(group, 'ISR 캐시 헤더', '--skip-cache')
        return
    }

    report.check(
        group,
        'cache-control ISR',
        ISR_CACHE_CONTROL_PARTS.every((part) => cacheControl.includes(part)),
        `cache-control=${cacheControl || '(없음)'}`,
    )
    const second = await requestPage(options.base, testCase.path, { viewer: testCase.viewer })
    const cacheState = second.headers.get('x-nextjs-cache')
    report.check(
        group,
        'x-nextjs-cache 두 번째 요청 HIT',
        cacheState === 'HIT',
        `x-nextjs-cache=${cacheState ?? '(없음, dev 서버이거나 ISR 이 아님)'}`,
    )
}

const runCase = async (qa: QaReport, testCase: HttpCase) => {
    const group = `${testCase.path}${testCase.viewer && testCase.viewer !== 'guest' ? ` (${testCase.viewer})` : ''}`
    const page = await requestPage(options.base, testCase.path, { viewer: testCase.viewer })
    if (!qa.check(group, `status ${testCase.status}`, page.status === testCase.status, page.error ?? `status=${page.status}`)) return

    const contentType = page.headers.get('content-type') ?? ''
    if (testCase.contentType)
        qa.check(group, `content-type ${testCase.contentType}`, contentType.startsWith(testCase.contentType), `content-type=${contentType}`)
    if (testCase.location) {
        const location = page.headers.get('location') ?? ''
        qa.check(
            group,
            `location ${testCase.location}`,
            location === testCase.location || location.endsWith(testCase.location),
            `location=${location}`,
        )
    }
    Object.entries(testCase.headers ?? {}).forEach(([name, part]) => {
        const value = page.headers.get(name) ?? ''
        qa.check(group, `header ${name}`, value.includes(part), `${name}=${value || '(없음)'}`)
    })
    if (testCase.pngSize) {
        const size = readPngSize(page.bytes)
        qa.check(
            group,
            `PNG ${testCase.pngSize.width}x${testCase.pngSize.height}`,
            size?.width === testCase.pngSize.width && size.height === testCase.pngSize.height,
            `size=${size ? `${size.width}x${size.height}` : '(PNG 아님)'}`,
        )
    }
    ;(testCase.texts ?? []).forEach((text) => qa.check(group, `본문에 '${text}'`, containsText(page.body, text), '응답에 없음'))
    ;(testCase.absentTexts ?? []).forEach((text) => qa.check(group, `'${text}' 노출 없음`, !containsText(page.body, text), '응답에 있음'))

    if (!contentType.startsWith(HTML_CONTENT_TYPE)) return
    if (testCase.meta) checkMeta(group, page.body, testCase.meta)
    if (testCase.jsonLd) checkJsonLd(group, page.body, testCase.jsonLd)
    if (testCase.render === 'isr')
        qa.check(group, `ISR 응답에 ${STREAMING_TEMPLATE_MARKER} 없음`, !page.body.includes(STREAMING_TEMPLATE_MARKER), '스트리밍 템플릿 있음')
    if (testCase.render) await checkCacheHeaders(group, testCase, page.headers)
}

const checkBotMetadata = async (path: string) => {
    for (const userAgent of BOT_USER_AGENTS) {
        const page = await requestPage(options.base, path, { userAgent })
        const head = readHead(page.body)
        const metaTags = readMetaTags(head)
        const missing = ['description', 'og:title', 'og:image', 'twitter:card'].filter((key) => !findMetaContent(metaTags, key))
        report.check(
            `${path} (UA ${userAgent})`,
            '<head> 에 title · 메타',
            page.status === 200 && readTitle(head) !== null && missing.length === 0,
            `status=${page.status}, title=${readTitle(head) ?? '(없음)'}, 없는 메타: ${missing.join(', ')}`,
        )
    }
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
    for (const testCase of CASES) await runCase(report, testCase)
    await checkBotMetadata('/')
    await checkBotMetadata(`/article/${MOCK_POST_ID.LONG}`)
}

await main()
await report.finish()
