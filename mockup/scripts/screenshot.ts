import { mkdir, writeFile } from 'node:fs/promises'
import { join, relative, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { chromium, type Browser, type Page } from 'playwright'
import { z } from 'zod'
import { MOCK_SCREEN_KEYS, MOCK_SCREENS, type MockScreenEntry } from '../lib/mock/mock-screens.constant'
import { MOCK_VIEWERS } from '../lib/mock/variant.constant'
import { MOCK_API_ORIGIN, MOCK_VIEWER_COOKIE } from '../mock-api/mock-api.constant'
import { DEV_OVERLAY_HIDDEN_STYLE } from './capture.constant'
import { formatHorizontalDouble } from './line-audit/format-horizontal-double'
import { formatLineMismatch } from './line-audit/format-line-mismatch'
import { formatOpenLineEnd } from './line-audit/format-open-line-end'
import { LINE_AUDIT_PRINT_LIMIT, LINE_AUDIT_THRESHOLD_PX, LINE_AUDIT_VIEWPORTS, LINE_AUDIT_WIDTHS } from './line-audit/line-audit.constant'
import type { BottomGapMeasurement, LineAuditSummary } from './line-audit/line-audit.type'
import { readBottomGap } from './line-audit/read-bottom-gap'
import { runLineAudit } from './line-audit/run-line-audit'
import { ROOT_SCREEN_SCENARIOS, ROOT_SCREENS, type RootScreenEntry } from './root-screens.constant'

const DEFAULT_BASE_URL = 'http://localhost:3100'
const DEFAULT_ROOT_BASE_URL = 'http://localhost:3000'
const SCREEN_FILES = ['mockup', 'root'] as const
const DEFAULT_WIDTHS = [380, 1280, 2560]
const DEFAULT_THEMES = ['dark', 'light'] as const
const LINE_AUDIT_THEMES = ['dark'] as const
const DEFAULT_CONCURRENCY = 4
const DEFAULT_OUT = 'screenshots'
const DEFAULT_MAX_BOTTOM_GAP_PX = 40
const REPORT_FILE_NAME = 'report.json'
const HEIGHT_BY_WIDTH: Record<number, number> = {
    380: 800,
    768: 1024,
    820: 1180,
    1024: 768,
    1280: 900,
    1366: 768,
    1440: 900,
    1512: 982,
    1536: 864,
    1680: 1050,
    1728: 1117,
    1920: 1080,
    2560: 1440,
    3440: 1440,
    3840: 2160,
}
const FALLBACK_HEIGHT = 900
const MOBILE_BREAKPOINT = 768
const HEADER_HEIGHT = { mobile: 40, desktop: 44 }
const PAGE_BAR_HEIGHT = 40
const HEIGHT_TOLERANCE = 0.5
const NAVIGATION_TIMEOUT_MS = 60_000
const NAVIGATION_RETRY_DELAY_MS = 1_000
const ACTION_TIMEOUT_MS = 5_000
const NETWORK_IDLE_TIMEOUT_MS = 4_000
const SETTLE_MS = 150
const ACTION_SETTLE_MS = 200
const ID_DIGITS = 2
const VIEWPORT_PATTERN = /^(\d+)x(\d+)$/
const LOCAL_PROTOCOLS = new Set(['data:', 'blob:', 'about:'])
const HEADER_SELECTOR = "[data-slot='site-header'], header[data-sticky-chrome='header']"
const PAGE_BAR_SELECTOR = "[data-slot='page-bar']"
const DEV_ONLY_NOT_FOUND_LOGS = ['Encountered a script tag while rendering React component', "Failed to execute 'measure' on 'Performance'"]

type Theme = (typeof DEFAULT_THEMES)[number]

type Viewport = { width: number; height: number }

type StepAction =
    | { type: 'click'; selector: string }
    | { type: 'hover'; selector: string }
    | { type: 'press'; key: string }
    | { type: 'fill'; selector: string; value: string }
    | { type: 'wait'; ms: number }

type InteractionStep = {
    name: string
    actions: readonly StepAction[]
    widths?: readonly number[]
    themes?: readonly Theme[]
    isFullPage?: boolean
}

const click = (selector: string): StepAction => ({ type: 'click', selector })
const wait = (ms: number): StepAction => ({ type: 'wait', ms })

const NARROW = [380]
const NARROW_TABLET = [380, 768]
const BELOW_2XL = [380, 768, 1024, 1280, 1440]
const SETTINGS_TAB_XL = [1280, 1440]
const ABOVE_XL = [1536, 2560]
const RAIL_WIDE = [1280, 2560]
const RAIL_XL = [1280]
const COMMON = [380, 1280]

const OPEN_SETTINGS_TAB = click("[data-slot='editor-tab-settings']")

const INTERACTION_STEPS: Record<number, readonly InteractionStep[]> = {
    9: [
        { name: 'tag-picker-open', actions: [click("[data-picker-trigger='article-tags']")], widths: NARROW_TABLET },
        { name: 'category-nextjs', actions: [click("[data-category-id='2']:visible")], widths: COMMON },
        { name: 'rail-tag-select', actions: [click("[data-slot='article-rail-tag'][data-tag-id='3']")], widths: RAIL_WIDE },
    ],
    10: [
        { name: 'status-menu-open', actions: [click("[data-filter='article-status']")], widths: COMMON },
        {
            name: 'status-draft',
            actions: [click("[data-filter='article-status']"), click("[data-menu='article-status'] [data-status='draft']")],
            widths: COMMON,
        },
    ],
    12: [
        { name: 'tag-picker-selected', actions: [click("[data-picker-trigger='article-tags']")], widths: NARROW_TABLET },
        { name: 'rail-tag-clear', actions: [click("[data-action='clear-tags']")], widths: RAIL_XL },
    ],
    14: [
        { name: 'condition-remove-first', actions: [click("[data-slot='article-condition-remove']")], widths: COMMON },
        { name: 'condition-reset', actions: [click("[data-action='reset-filter']")], widths: COMMON },
    ],
    23: [{ name: 'toc-open', actions: [click("[data-slot='post-toc'] [data-slot='collapsible-trigger']")], widths: NARROW_TABLET }],
    24: [
        { name: 'comment-edit', actions: [click("[aria-label='댓글 수정']")], widths: COMMON },
        { name: 'comment-delete-dialog', actions: [click("[aria-label='댓글 삭제']")], widths: COMMON },
    ],
    25: [
        { name: 'post-admin-menu', actions: [click("[aria-label='글 관리 더보기']")], widths: COMMON },
        { name: 'post-delete-dialog', actions: [click("[aria-label='글 관리 더보기']"), click("[data-action='delete-post']")], widths: COMMON },
        { name: 'comment-manage-menu', actions: [click("[aria-label$='님의 댓글 관리']")], widths: COMMON },
        {
            name: 'comment-manage-delete-dialog',
            actions: [click("[aria-label$='님의 댓글 관리']"), click("[data-action='delete-comment']")],
            widths: COMMON,
        },
    ],
    31: [{ name: 'draft-admin-menu', actions: [click("[aria-label='글 관리 더보기']")], widths: COMMON }],
    40: [
        { name: 'lightbox-open', actions: [click("[data-slot='log-image-trigger']")], widths: COMMON },
        { name: 'lightbox-next', actions: [click("[data-slot='log-image-trigger']"), click("[aria-label='다음 이미지']")], widths: COMMON },
        { name: 'profile-info-open', actions: [click("[data-slot='log-profile-toggle']")], widths: NARROW },
        { name: 'load-more', actions: [click("[data-slot='log-load-more']"), wait(1200)], widths: COMMON },
    ],
    42: [
        { name: 'delete-dialog', actions: [click("[data-slot='log-delete']")], widths: COMMON },
        { name: 'composer-attach', actions: [click("[data-slot='log-attach']"), wait(1200)], widths: COMMON },
    ],
    48: [{ name: 'retry', actions: [click("[data-slot='log-feed-end'] button"), wait(1200)], widths: COMMON }],
    50: [
        { name: 'tab-preview', actions: [click("[data-slot='editor-tab-preview']")], widths: NARROW_TABLET },
        { name: 'tab-settings', actions: [OPEN_SETTINGS_TAB], widths: BELOW_2XL },
        { name: 'publish-invalid', actions: [click("[data-slot='editor-save-publish']")], widths: COMMON },
        { name: 'category-combobox-open', actions: [click('button#editor-category')], widths: ABOVE_XL },
        { name: 'settings-category-combobox-open', actions: [OPEN_SETTINGS_TAB, click('button#editor-category')], widths: SETTINGS_TAB_XL },
    ],
    51: [{ name: 'tab-settings', actions: [OPEN_SETTINGS_TAB], widths: BELOW_2XL }],
    56: [
        { name: 'tab-settings', actions: [OPEN_SETTINGS_TAB], widths: BELOW_2XL },
        { name: 'tab-preview', actions: [click("[data-slot='editor-tab-preview']")], widths: NARROW_TABLET },
        { name: 'tag-combobox-open', actions: [click('button#editor-tags')], widths: ABOVE_XL },
        { name: 'image-tile-menu', actions: [click("[data-slot='editor-image-tile']")], widths: ABOVE_XL },
        { name: 'post-delete-dialog', actions: [click("[data-slot='editor-post-delete']")], widths: ABOVE_XL },
        { name: 'settings-tag-combobox-open', actions: [OPEN_SETTINGS_TAB, click('button#editor-tags')], widths: SETTINGS_TAB_XL },
        { name: 'settings-image-tile-menu', actions: [OPEN_SETTINGS_TAB, click("[data-slot='editor-image-tile']")], widths: SETTINGS_TAB_XL },
        { name: 'settings-post-delete-dialog', actions: [OPEN_SETTINGS_TAB, click("[data-slot='editor-post-delete']")], widths: SETTINGS_TAB_XL },
        { name: 'image-tile-menu-mobile', actions: [OPEN_SETTINGS_TAB, click("[data-slot='editor-image-tile']")], widths: NARROW_TABLET },
    ],
    57: [{ name: 'tab-preview', actions: [click("[data-slot='editor-tab-preview']")], widths: NARROW_TABLET }],
    65: [{ name: 'retry', actions: [click("[data-slot='login-error-actions'] button"), wait(1200)], widths: COMMON }],
    67: [{ name: 'page-bar-more-menu', actions: [click("[aria-label='글 관리 더보기']")], widths: COMMON }],
}

type ScreenEntry = MockScreenEntry | RootScreenEntry

type Capture = { entry: ScreenEntry; viewport: Viewport; isViewportShot: boolean; theme: Theme; step: InteractionStep | null }

type Measurement = {
    overflowX: number
    headerHeight: number | null
    pageBarHeights: number[]
    h1Count: number
}

type CaptureResult = {
    id: number
    screen: string
    variant: string
    step: string | null
    url: string
    width: number
    height: number
    isViewportShot: boolean
    theme: Theme
    expectedStatus: number
    status: number | null
    overflowX: number | null
    headerHeight: number | null
    expectedHeaderHeight: number
    pageBarHeights: number[]
    consoleErrors: string[]
    blockedRequests: string[]
    h1Count: number | null
    lineAudit: LineAuditSummary | null
    bottomGap: BottomGapMeasurement | null
    file: string | null
    error: string | null
    failures: string[]
}

const toList = (value: string) =>
    value
        .split(',')
        .map((item) => item.trim())
        .filter((item) => item.length > 0)

const toNumberList = (value: string) =>
    toList(value).flatMap((item) => {
        const [from, to] = item.split('-').map(Number)

        if (to === undefined || Number.isNaN(to) || from === undefined) {
            return [Number(item)]
        }

        return Array.from({ length: to - from + 1 }, (_, offset) => from + offset)
    })

const toViewportList = (value: string) =>
    toList(value).map((item) => {
        const match = VIEWPORT_PATTERN.exec(item)

        return { width: Number(match?.[1] ?? Number.NaN), height: Number(match?.[2] ?? Number.NaN) }
    })

const argsSchema = z.object({
    ids: z
        .string()
        .optional()
        .transform((value) => (value === undefined ? undefined : toNumberList(value)))
        .pipe(z.array(z.number().int().positive()).optional()),
    screens: z
        .string()
        .optional()
        .transform((value) => (value === undefined ? undefined : toList(value)))
        .pipe(z.array(z.enum(MOCK_SCREEN_KEYS)).optional()),
    widths: z
        .string()
        .optional()
        .transform((value) => (value === undefined ? undefined : toNumberList(value)))
        .pipe(z.array(z.number().int().positive()).min(1).optional()),
    themes: z
        .string()
        .optional()
        .transform((value) => (value === undefined ? undefined : toList(value)))
        .pipe(z.array(z.enum(DEFAULT_THEMES)).min(1).optional()),
    viewports: z
        .string()
        .optional()
        .transform((value) => (value === undefined ? undefined : toViewportList(value)))
        .pipe(
            z
                .array(z.object({ width: z.number().int().positive(), height: z.number().int().positive() }))
                .min(1)
                .optional(),
        ),
    out: z.string().min(1).default(DEFAULT_OUT),
    base: z.url().optional(),
    screensFile: z.enum(SCREEN_FILES).default('mockup'),
    viewer: z.enum(MOCK_VIEWERS).optional(),
    scenario: z.enum(ROOT_SCREEN_SCENARIOS).default('default'),
    apiOrigin: z.url().default(MOCK_API_ORIGIN),
    concurrency: z.coerce.number().int().min(1).max(16).default(DEFAULT_CONCURRENCY),
    noShots: z.boolean().default(false),
    noSteps: z.boolean().default(false),
    auditLines: z.boolean().default(false),
    lineThreshold: z.coerce.number().positive().default(LINE_AUDIT_THRESHOLD_PX),
    viewportShots: z.boolean().default(false),
    maxBottomGap: z.coerce.number().int().nonnegative().default(DEFAULT_MAX_BOTTOM_GAP_PX),
})

const { values } = parseArgs({
    options: {
        'ids': { type: 'string' },
        'screens': { type: 'string' },
        'widths': { type: 'string' },
        'themes': { type: 'string' },
        'viewports': { type: 'string' },
        'out': { type: 'string' },
        'base': { type: 'string' },
        'screens-file': { type: 'string' },
        'viewer': { type: 'string' },
        'scenario': { type: 'string' },
        'api-origin': { type: 'string' },
        'concurrency': { type: 'string' },
        'no-shots': { type: 'boolean' },
        'no-steps': { type: 'boolean' },
        'audit-lines': { type: 'boolean' },
        'line-threshold': { type: 'string' },
        'viewport-shots': { type: 'boolean' },
        'max-bottom-gap': { type: 'string' },
    },
    strict: true,
})

const args = argsSchema.parse({
    ...values,
    noShots: values['no-shots'],
    noSteps: values['no-steps'],
    auditLines: values['audit-lines'],
    lineThreshold: values['line-threshold'],
    viewportShots: values['viewport-shots'],
    maxBottomGap: values['max-bottom-gap'],
    screensFile: values['screens-file'],
    apiOrigin: values['api-origin'],
})
const isRootScreens = args.screensFile === 'root'
const baseUrl = args.base ?? (isRootScreens ? DEFAULT_ROOT_BASE_URL : DEFAULT_BASE_URL)
const apiOrigin = new URL(args.apiOrigin).origin
const isViewportMode = args.viewportShots || args.viewports !== undefined
const widths = args.widths ?? (args.auditLines ? LINE_AUDIT_WIDTHS : DEFAULT_WIDTHS)
const themes = args.themes ?? (args.auditLines && !isViewportMode ? LINE_AUDIT_THEMES : DEFAULT_THEMES)
const viewports: readonly Viewport[] = isViewportMode
    ? (args.viewports ?? LINE_AUDIT_VIEWPORTS).filter((viewport) => args.widths === undefined || args.widths.includes(viewport.width))
    : widths.map((width) => ({ width, height: HEIGHT_BY_WIDTH[width] ?? FALLBACK_HEIGHT }))
const baseOrigin = new URL(baseUrl).origin
const outDir = resolve(args.out)

const screenSource: readonly ScreenEntry[] = isRootScreens ? ROOT_SCREENS.filter((entry) => entry.scenario === args.scenario) : MOCK_SCREENS

const selectedEntries = screenSource.filter(
    (entry) => (args.ids === undefined || args.ids.includes(entry.id)) && (args.screens === undefined || args.screens.includes(entry.screen)),
)

const toSizeLabel = ({ viewport, isViewportShot }: Pick<Capture, 'viewport' | 'isViewportShot'>) =>
    isViewportShot ? `${viewport.width}x${viewport.height}` : String(viewport.width)

const toFileName = (capture: Capture) => {
    const { entry, theme, step } = capture
    const variant = step ? `${entry.variant}-${step.name}` : entry.variant

    return `${String(entry.id).padStart(ID_DIGITS, '0')}-${variant}--${toSizeLabel(capture)}--${theme}.png`
}

const buildCaptures = () =>
    selectedEntries.flatMap((entry) => {
        const hasSteps = !args.noSteps && (!('hasSteps' in entry) || entry.hasSteps)
        const steps = hasSteps ? (INTERACTION_STEPS[entry.id] ?? []) : []
        const pageCaptures = viewports.flatMap((viewport) =>
            themes.map((theme) => ({ entry, viewport, isViewportShot: isViewportMode, theme, step: null })),
        )
        const stepCaptures = steps.flatMap((step) =>
            viewports
                .filter((viewport) => step.widths === undefined || step.widths.includes(viewport.width))
                .flatMap((viewport) =>
                    themes
                        .filter((theme) => step.themes === undefined || step.themes.includes(theme))
                        .map((theme) => ({ entry, viewport, isViewportShot: isViewportMode, theme, step })),
                ),
        )

        return [...pageCaptures, ...stepCaptures] satisfies Capture[]
    })

const measurePage = (selectors: { header: string; pageBar: string }) => {
    const root = document.documentElement
    const header = document.querySelector(selectors.header)

    return {
        overflowX: root.scrollWidth - root.clientWidth,
        headerHeight: header ? header.getBoundingClientRect().height : null,
        pageBarHeights: Array.from(document.querySelectorAll(selectors.pageBar)).map((bar) => bar.getBoundingClientRect().height),
        h1Count: document.querySelectorAll('h1').length,
    } satisfies Measurement
}

const runAction = async (page: Page, action: StepAction) => {
    if (action.type === 'click') {
        await page.locator(action.selector).first().click({ timeout: ACTION_TIMEOUT_MS })
    }
    if (action.type === 'hover') {
        await page.locator(action.selector).first().hover({ timeout: ACTION_TIMEOUT_MS })
    }
    if (action.type === 'press') {
        await page.keyboard.press(action.key)
    }
    if (action.type === 'fill') {
        await page.locator(action.selector).first().fill(action.value, { timeout: ACTION_TIMEOUT_MS })
    }
    if (action.type === 'wait') {
        await page.waitForTimeout(action.ms)
        return
    }

    await page.waitForTimeout(ACTION_SETTLE_MS)
}

const openPage = async (page: Page, targetUrl: string) => {
    try {
        return await page.goto(targetUrl, { waitUntil: 'load', timeout: NAVIGATION_TIMEOUT_MS })
    } catch {
        await page.waitForTimeout(NAVIGATION_RETRY_DELAY_MS)

        return page.goto(targetUrl, { waitUntil: 'load', timeout: NAVIGATION_TIMEOUT_MS })
    }
}

const runCapture = async (browser: Browser, capture: Capture) => {
    const { entry, viewport, isViewportShot, theme, step } = capture
    const targetUrl = new URL(entry.url, baseUrl).href
    const cookieViewer = args.viewer ?? (isRootScreens ? entry.viewer : undefined)
    const expectedHeaderHeight = viewport.width < MOBILE_BREAKPOINT ? HEADER_HEIGHT.mobile : HEADER_HEIGHT.desktop
    const fileName = toFileName(capture)
    const filePath = join(outDir, entry.screen, fileName)
    const blockedRequests: string[] = []
    const consoleErrors: string[] = []
    const result: CaptureResult = {
        id: entry.id,
        screen: entry.screen,
        variant: step ? `${entry.variant}/${step.name}` : entry.variant,
        step: step?.name ?? null,
        url: entry.url,
        width: viewport.width,
        height: viewport.height,
        isViewportShot,
        theme,
        expectedStatus: entry.expectedStatus,
        status: null,
        overflowX: null,
        headerHeight: null,
        expectedHeaderHeight,
        pageBarHeights: [],
        consoleErrors,
        blockedRequests,
        h1Count: null,
        lineAudit: null,
        bottomGap: null,
        file: null,
        error: null,
        failures: [],
    }
    const context = await browser.newContext({
        viewport,
        deviceScaleFactor: 1,
        colorScheme: theme,
        reducedMotion: 'reduce',
    })

    try {
        if (cookieViewer) await context.addCookies([{ name: MOCK_VIEWER_COOKIE, value: cookieViewer, url: baseUrl }])

        const page = await context.newPage()

        await page.route('**/*', async (route) => {
            const requestUrl = new URL(route.request().url())
            const isLocal = requestUrl.origin === baseOrigin || requestUrl.origin === apiOrigin || LOCAL_PROTOCOLS.has(requestUrl.protocol)

            if (isLocal) {
                await route.continue()
                return
            }

            blockedRequests.push(requestUrl.href)
            await route.abort('blockedbyclient')
        })
        page.on('console', (message) => {
            const isDocumentStatusLog = message.text().startsWith('Failed to load resource') && message.location().url === targetUrl

            const isDevOnlyNotFoundLog = entry.expectedStatus === 404 && DEV_ONLY_NOT_FOUND_LOGS.some((fragment) => message.text().includes(fragment))

            if (message.type() === 'error' && !isDocumentStatusLog && !isDevOnlyNotFoundLog) {
                consoleErrors.push(message.text())
            }
        })
        page.on('pageerror', (error) => {
            const isDevOnlyNotFoundError =
                entry.expectedStatus === 404 && DEV_ONLY_NOT_FOUND_LOGS.some((fragment) => error.message.includes(fragment))

            if (!isDevOnlyNotFoundError) {
                consoleErrors.push(error.message)
            }
        })

        const response = await openPage(page, targetUrl)

        result.status = response?.status() ?? null
        await page.evaluate(async () => {
            await document.fonts.ready
        })
        await page.waitForLoadState('networkidle', { timeout: NETWORK_IDLE_TIMEOUT_MS }).catch(() => undefined)
        await page.addStyleTag({ content: DEV_OVERLAY_HIDDEN_STYLE })

        for (const action of step?.actions ?? []) {
            await runAction(page, action)
        }

        await page.waitForTimeout(SETTLE_MS)

        const measurement = await page.evaluate(measurePage, { header: HEADER_SELECTOR, pageBar: PAGE_BAR_SELECTOR })

        result.overflowX = measurement.overflowX
        result.headerHeight = measurement.headerHeight
        result.pageBarHeights = measurement.pageBarHeights
        result.h1Count = measurement.h1Count

        if (args.auditLines) {
            result.lineAudit = (await runLineAudit(page, args.lineThreshold)).summary
        }

        if (!args.noShots || isViewportShot) {
            const isFullPage = step ? (step.isFullPage ?? false) : !isViewportShot

            if (!args.noShots) {
                await mkdir(join(outDir, entry.screen), { recursive: true })
            }

            const png = await page.screenshot({ path: args.noShots ? undefined : filePath, fullPage: isFullPage })

            result.file = args.noShots ? null : relative(process.cwd(), filePath)

            if (isViewportShot && !isFullPage) {
                result.bottomGap = await readBottomGap(page, png)
            }
        }
    } catch (error) {
        result.error = error instanceof Error ? error.message.split('\n')[0] : String(error)
    } finally {
        await context.close()
    }

    return result
}

const countMismatches = (lineAudit: LineAuditSummary | null) => {
    const near = lineAudit?.mismatches.filter((mismatch) => mismatch.kind === 'near').length ?? 0

    return {
        near,
        double: (lineAudit?.mismatches.length ?? 0) - near + (lineAudit?.horizontalDoubles.length ?? 0),
        open: lineAudit?.openEnds.length ?? 0,
    }
}

const collectFailures = (result: CaptureResult) => {
    const failures: string[] = []
    const lineCounts = countMismatches(result.lineAudit)
    const bottomGapPx = result.bottomGap?.bottomGapPx ?? 0
    const topGapPx = result.bottomGap?.topGapPx ?? 0

    if (result.error) {
        failures.push(`error: ${result.error}`)
    }
    if (result.status !== null && result.status !== result.expectedStatus) {
        failures.push(`status ${result.status} (expected ${result.expectedStatus})`)
    }
    if (result.overflowX !== null && result.overflowX !== 0) {
        failures.push(`overflowX ${result.overflowX}`)
    }
    if (result.error === null && result.headerHeight === null) {
        failures.push('header missing')
    }
    if (result.headerHeight !== null && Math.abs(result.headerHeight - result.expectedHeaderHeight) > HEIGHT_TOLERANCE) {
        failures.push(`header ${result.headerHeight} (expected ${result.expectedHeaderHeight})`)
    }
    result.pageBarHeights
        .filter((height) => Math.abs(height - PAGE_BAR_HEIGHT) > HEIGHT_TOLERANCE)
        .forEach((height) => failures.push(`page-bar ${height} (expected ${PAGE_BAR_HEIGHT})`))
    if (result.consoleErrors.length > 0) {
        failures.push(`console errors ${result.consoleErrors.length}`)
    }
    if (result.blockedRequests.length > 0) {
        failures.push(`external requests ${result.blockedRequests.length}`)
    }
    if (result.h1Count !== null && result.h1Count !== 1) {
        failures.push(`h1 ${result.h1Count} (expected 1)`)
    }
    if (lineCounts.near + lineCounts.double + lineCounts.open > 0) {
        failures.push(`lines ${lineCounts.near} near, ${lineCounts.double} double, ${lineCounts.open} open ends`)
    }
    if (bottomGapPx > args.maxBottomGap && bottomGapPx - topGapPx > args.maxBottomGap) {
        failures.push(`bottom gap ${bottomGapPx}px, top gap ${topGapPx}px (max ${args.maxBottomGap} beyond the top gap)`)
    }

    return failures
}

const runPool = async <T, R>(items: readonly T[], concurrency: number, worker: (item: T) => Promise<R>) => {
    const results: R[] = new Array(items.length)
    let nextIndex = 0

    const runWorker = async () => {
        while (nextIndex < items.length) {
            const index = nextIndex
            nextIndex += 1
            results[index] = await worker(items[index] as T)
        }
    }

    await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, runWorker))

    return results
}

const formatNumber = (value: number | null) => (value === null ? '-' : String(Math.round(value * 10) / 10))

const formatLineCell = (lineAudit: LineAuditSummary | null) => {
    if (!lineAudit) return '-'

    const { near, double, open } = countMismatches(lineAudit)

    return [String(near), double > 0 ? `+${double}d` : '', open > 0 ? `+${open}o` : ''].join('')
}

const formatGapCell = (bottomGap: BottomGapMeasurement | null) => {
    if (!bottomGap) return '-'

    return bottomGap.isScrollable ? 'scroll' : `${formatNumber(bottomGap.bottomGapPx)}/${formatNumber(bottomGap.topGapPx)}`
}

const toSizeCell = (result: CaptureResult) =>
    toSizeLabel({ viewport: { width: result.width, height: result.height }, isViewportShot: result.isViewportShot })

const printRows = (header: readonly string[], rows: readonly (readonly string[])[]) => {
    const columnWidths = header.map((title, column) => Math.max(title.length, ...rows.map((row) => row[column]?.length ?? 0)))
    const toLine = (cells: readonly string[]) => cells.map((cell, column) => cell.padEnd(columnWidths[column] ?? 0)).join('  ')

    console.log(toLine(header))
    console.log(columnWidths.map((width) => '-'.repeat(width)).join('  '))
    rows.forEach((row) => console.log(toLine(row)))
}

const printTable = (results: readonly CaptureResult[]) =>
    printRows(
        ['#', 'variant', 'size', 'theme', 'status', 'overflowX', 'header', 'page-bar', 'console', 'external', 'h1', 'lines', 'gap b/t', 'result'],
        results.map((result) => [
            String(result.id).padStart(ID_DIGITS, '0'),
            result.variant,
            toSizeCell(result),
            result.theme,
            formatNumber(result.status),
            formatNumber(result.overflowX),
            formatNumber(result.headerHeight),
            result.pageBarHeights.length === 0 ? '-' : result.pageBarHeights.map(formatNumber).join('/'),
            String(result.consoleErrors.length),
            String(result.blockedRequests.length),
            formatNumber(result.h1Count),
            formatLineCell(result.lineAudit),
            formatGapCell(result.bottomGap),
            result.failures.length === 0 ? 'ok' : 'FAIL',
        ]),
    )

const summarizeLinesByScreen = (results: readonly CaptureResult[]) =>
    Object.values(Object.groupBy(results, (result) => `${result.id}|${result.variant}`)).flatMap((group) => {
        const first = group?.[0]

        if (!group || !first) return []

        const counted = group.map((result) => ({ size: toSizeCell(result), ...countMismatches(result.lineAudit) }))
        const failing = counted.filter(({ near, double, open }) => near + double + open > 0)

        return [
            {
                id: first.id,
                variant: first.variant,
                url: first.url,
                captures: group.length,
                failingCaptures: failing.length,
                near: counted.reduce((sum, { near }) => sum + near, 0),
                double: counted.reduce((sum, { double }) => sum + double, 0),
                open: counted.reduce((sum, { open }) => sum + open, 0),
                failingSizes: [...new Set(failing.map(({ size }) => size))],
            },
        ]
    })

const printLineDetails = (results: readonly CaptureResult[]) => {
    results
        .filter((result) => {
            const { near, double, open } = countMismatches(result.lineAudit)

            return near + double + open > 0
        })
        .forEach((result) => {
            const { near, double, open } = countMismatches(result.lineAudit)
            const printed = [
                ...(result.lineAudit?.mismatches ?? []).map((mismatch) => formatLineMismatch(mismatch, '    ')),
                ...(result.lineAudit?.horizontalDoubles ?? []).map((horizontalDouble) => formatHorizontalDouble(horizontalDouble, '    ')),
                ...(result.lineAudit?.openEnds ?? []).map((openEnd) => formatOpenLineEnd(openEnd, '    ')),
            ]

            console.log(
                `LINES ${String(result.id).padStart(ID_DIGITS, '0')} ${result.variant} ${toSizeCell(result)} ${result.theme} ${result.url}: ${near} near, ${double} double, ${open} open ends`,
            )
            printed.slice(0, LINE_AUDIT_PRINT_LIMIT).forEach((lines) => lines.forEach((line) => console.log(line)))

            if (printed.length > LINE_AUDIT_PRINT_LIMIT) {
                console.log(`    ... ${printed.length - LINE_AUDIT_PRINT_LIMIT} more in ${REPORT_FILE_NAME}`)
            }
        })
}

const main = async () => {
    const captures = buildCaptures()

    if (captures.length === 0) {
        console.error('no captures selected (check --ids and --screens)')
        process.exit(1)
    }

    const startedAt = Date.now()
    const browser = await chromium.launch()

    try {
        const results = await runPool(captures, args.concurrency, (capture) => runCapture(browser, capture))

        results.forEach((result) => {
            result.failures = collectFailures(result)
        })
        results.sort(
            (a, b) =>
                a.id - b.id ||
                a.width - b.width ||
                a.height - b.height ||
                a.theme.localeCompare(b.theme) ||
                (a.step ?? '').localeCompare(b.step ?? ''),
        )

        printTable(results)

        const failed = results.filter((result) => result.failures.length > 0)
        const errored = results.filter((result) => result.error !== null)
        const lineSummary = args.auditLines ? summarizeLinesByScreen(results) : []
        const elapsedSeconds = Math.round((Date.now() - startedAt) / 100) / 10

        failed.forEach((result) => {
            console.log(
                `FAIL ${String(result.id).padStart(ID_DIGITS, '0')} ${result.variant} ${toSizeCell(result)} ${result.theme}: ${result.failures.join('; ')}`,
            )
            result.consoleErrors.slice(0, 3).forEach((message) => console.log(`    console: ${message}`))
            result.blockedRequests.slice(0, 3).forEach((requestUrl) => console.log(`    external: ${requestUrl}`))
        })

        if (args.auditLines) {
            printLineDetails(results)
            console.log('line audit by screen')
            printRows(
                ['#', 'variant', 'failing', 'near', 'double', 'open', 'failing sizes'],
                lineSummary.map((row) => [
                    String(row.id).padStart(ID_DIGITS, '0'),
                    row.variant,
                    `${row.failingCaptures}/${row.captures}`,
                    String(row.near),
                    String(row.double),
                    String(row.open),
                    row.failingSizes.join(',') || '-',
                ]),
            )
            Object.entries(
                Object.groupBy(
                    results.flatMap((result) => result.lineAudit?.exceptionHits ?? []),
                    (hit) => hit.name,
                ),
            ).forEach(([name, hits]) => console.log(`line exception ${name}: ${hits?.length ?? 0} lines left out`))
        }

        console.log(
            `captures ${results.length}, failed ${failed.length}, errors ${errored.length}, ${elapsedSeconds}s${args.noShots ? ', no screenshots' : `, out ${relative(process.cwd(), outDir) || '.'}`}`,
        )

        await mkdir(outDir, { recursive: true })
        await writeFile(
            join(outDir, REPORT_FILE_NAME),
            JSON.stringify(
                {
                    generatedAt: new Date().toISOString(),
                    base: baseUrl,
                    options: {
                        screensFile: args.screensFile,
                        viewer: args.viewer,
                        scenario: isRootScreens ? args.scenario : undefined,
                        apiOrigin,
                        ids: args.ids,
                        screens: args.screens,
                        viewports,
                        isViewportMode,
                        themes,
                        noShots: args.noShots,
                        noSteps: args.noSteps,
                        auditLines: args.auditLines,
                        lineThreshold: args.lineThreshold,
                        maxBottomGap: args.maxBottomGap,
                    },
                    totals: { captures: results.length, failed: failed.length, errors: errored.length, elapsedSeconds },
                    lineSummary,
                    results,
                },
                null,
                2,
            ),
        )

        process.exitCode = failed.length > 0 ? 1 : 0
    } finally {
        await browser.close()
    }
}

await main()
