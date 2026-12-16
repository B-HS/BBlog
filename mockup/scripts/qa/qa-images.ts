import { parseArgs } from 'node:util'
import { chromium, type Browser } from 'playwright'
import { MOCK_POST_ID } from '../../mock-api/seed/mock-seed.constant'
import { MOCK_VIEWER_COOKIE } from '../../mock-api/mock-api.constant'
import { createQaReport, isServerReachable, QA_OPTION_DEFINITIONS, qaOptionsSchema } from './qa-common'

type QaViewport = { width: number; height: number; deviceScaleFactor: number }

type ImageSnapshot = {
    src: string
    currentSrc: string
    srcset: string
    sizes: string
    widthAttribute: string | null
    heightAttribute: string | null
    loading: string | null
    renderedWidth: number
    opacity: number
    isComplete: boolean
    isInProse: boolean
    isInLog: boolean
    isAvatar: boolean
}

const VIEWPORTS: readonly QaViewport[] = [
    { width: 380, height: 800, deviceScaleFactor: 2 },
    { width: 768, height: 1024, deviceScaleFactor: 1 },
    { width: 1440, height: 900, deviceScaleFactor: 1 },
    { width: 2560, height: 1440, deviceScaleFactor: 1 },
]
const PROSE_PAGES = [`/article/${MOCK_POST_ID.LONG}`, `/article/${MOCK_POST_ID.LATEST}`]
const LOG_PAGES = ['/log']
const MOBILE_MAX_WIDTH = 767
const BANNER_REQUEST_PATTERN = /log-banner-strip/
const OPTIMIZER_PATH = '/_next/image'
const WIDTH_DESCRIPTOR_PATTERN = /\s(\d+)w$/
const NAVIGATION_TIMEOUT_MS = 60_000
const NETWORK_IDLE_TIMEOUT_MS = 5_000
const SCROLL_STEP_PX = 600
const SCROLL_SETTLE_MS = 120
const PROSE_SELECTOR = "[data-slot='post-prose']"
const LOG_SELECTOR = "[data-slot^='log-']"
const AVATAR_IMAGE_SELECTOR = "[data-slot='avatar-image']"

const { values } = parseArgs({ options: QA_OPTION_DEFINITIONS, strict: true })
const options = qaOptionsSchema.parse(values)
const report = createQaReport('qa-images', options.out)

const readCandidateWidths = (srcset: string) =>
    srcset
        .split(',')
        .map((candidate) => Number(WIDTH_DESCRIPTOR_PATTERN.exec(candidate.trim())?.[1] ?? Number.NaN))
        .filter((width) => Number.isFinite(width))
        .toSorted((a, b) => a - b)

const readRequestedWidth = (currentSrc: string) => {
    if (!URL.canParse(currentSrc)) return null

    const width = Number(new URL(currentSrc).searchParams.get('w'))
    return Number.isFinite(width) && width > 0 ? width : null
}

const snapshotImages = (selectors: { prose: string; log: string; avatar: string }) =>
    Array.from(document.querySelectorAll('img')).map((image) => ({
        src: image.getAttribute('src') ?? '',
        currentSrc: image.currentSrc,
        srcset: image.getAttribute('srcset') ?? '',
        sizes: image.getAttribute('sizes') ?? '',
        widthAttribute: image.getAttribute('width'),
        heightAttribute: image.getAttribute('height'),
        loading: image.getAttribute('loading'),
        renderedWidth: image.getBoundingClientRect().width,
        opacity: Number(getComputedStyle(image).opacity),
        isComplete: image.complete && image.naturalWidth > 0,
        isInProse: image.closest(selectors.prose) !== null,
        isInLog: image.closest(selectors.log) !== null,
        isAvatar: image.matches(selectors.avatar),
    }))

const scrollThroughPage = async ({ step, settleMs }: { step: number; settleMs: number }) => {
    const total = document.documentElement.scrollHeight
    for (let top = 0; top < total; top += step) {
        window.scrollTo(0, top)
        await new Promise((resolve) => setTimeout(resolve, settleMs))
    }
    window.scrollTo(0, 0)
}

const checkProseImages = (group: string, images: readonly ImageSnapshot[], viewport: QaViewport) => {
    const prose = images.filter((image) => image.isInProse)
    if (!report.check(group, '본문 이미지 있음', prose.length > 0, '본문 [data-slot=post-prose] 안에 img 없음')) return

    prose.forEach((image, index) => {
        const label = `본문 이미지 ${index + 1}`
        const isOptimized = image.src.includes(OPTIMIZER_PATH)
        report.check(group, `${label} 최적화 주소`, isOptimized, `src=${image.src}`)
        report.check(
            group,
            `${label} srcset · sizes`,
            image.srcset.length > 0 && image.sizes.length > 0,
            `srcset=${image.srcset ? 'O' : 'X'}, sizes=${image.sizes || '(없음)'}`,
        )
        report.check(
            group,
            `${label} width/height`,
            image.widthAttribute !== null && image.heightAttribute !== null,
            `${image.widthAttribute}x${image.heightAttribute}`,
        )
        report.check(
            group,
            `${label} loading`,
            image.loading === (index === 0 ? 'eager' : 'lazy'),
            `loading=${image.loading}, 기대 ${index === 0 ? 'eager' : 'lazy'}`,
        )
        report.check(group, `${label} 보임`, image.opacity > 0, `opacity=${image.opacity}`)

        const candidates = readCandidateWidths(image.srcset)
        const requested = readRequestedWidth(image.currentSrc)
        const needed = image.renderedWidth * viewport.deviceScaleFactor
        const expected = candidates.find((candidate) => candidate >= needed) ?? candidates.at(-1)
        if (!image.isComplete || requested === null || expected === undefined) {
            report.skip(group, `${label} 요청 폭`, `불러오지 않음(currentSrc=${image.currentSrc || '-'})`)
            return
        }
        report.check(
            group,
            `${label} 요청 폭`,
            requested === expected,
            `요청 w=${requested}, 표시 ${Math.round(needed)}px 이상 중 가장 작은 후보 ${expected}`,
        )
    })
}

const checkLogImages = (group: string, images: readonly ImageSnapshot[]) => {
    const thumbnails = images.filter((image) => image.isInLog && !image.isAvatar && image.src.includes(OPTIMIZER_PATH))
    if (!report.check(group, '로그 썸네일 있음', thumbnails.length > 0, '로그 안에 최적화된 img 없음')) return

    const missing = thumbnails.filter((image) => !image.srcset || !image.sizes)
    report.check(group, '로그 썸네일 srcset · sizes', missing.length === 0, `${missing.length}/${thumbnails.length} 개 빠짐`)
}

const runPage = async (browser: Browser, path: string, viewport: QaViewport) => {
    const group = `${path} @${viewport.width}x${viewport.height} dpr${viewport.deviceScaleFactor}`
    const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        deviceScaleFactor: viewport.deviceScaleFactor,
    })
    const bannerRequests: string[] = []

    try {
        await context.addCookies([{ name: MOCK_VIEWER_COOKIE, value: 'guest', url: options.base }])
        const page = await context.newPage()
        page.on('request', (request) => {
            if (BANNER_REQUEST_PATTERN.test(request.url())) bannerRequests.push(request.url())
        })

        const response = await page.goto(new URL(path, options.base).href, { waitUntil: 'load', timeout: NAVIGATION_TIMEOUT_MS })
        if (!report.check(group, 'status 200', response?.status() === 200, `status=${response?.status() ?? '-'}`)) return

        await page.evaluate(scrollThroughPage, { step: SCROLL_STEP_PX, settleMs: SCROLL_SETTLE_MS })
        await page.waitForLoadState('networkidle', { timeout: NETWORK_IDLE_TIMEOUT_MS }).catch(() => undefined)
        const images = await page.evaluate(snapshotImages, { prose: PROSE_SELECTOR, log: LOG_SELECTOR, avatar: AVATAR_IMAGE_SELECTOR })

        const withoutSource = images.filter((image) => !image.src)
        report.check(group, '모든 img 에 src', withoutSource.length === 0, `${withoutSource.length}/${images.length} 개 src 없음`)
        if (PROSE_PAGES.includes(path)) checkProseImages(group, images, viewport)
        if (!LOG_PAGES.includes(path)) return

        checkLogImages(group, images)
        if (viewport.width <= MOBILE_MAX_WIDTH)
            report.check(group, '모바일 배너 요청 0', bannerRequests.length === 0, `요청 ${bannerRequests.length}건`)
        if (viewport.width > MOBILE_MAX_WIDTH) report.check(group, '배너 요청 있음', bannerRequests.length > 0, '배너 요청 없음')
    } catch (error) {
        report.check(group, '페이지 검사', false, error instanceof Error ? error.message.split('\n')[0] : String(error))
    } finally {
        await context.close()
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

    const browser = await chromium.launch()
    try {
        for (const path of [...PROSE_PAGES, ...LOG_PAGES]) {
            for (const viewport of VIEWPORTS) await runPage(browser, path, viewport)
        }
    } finally {
        await browser.close()
    }
}

await main()
await report.finish()
