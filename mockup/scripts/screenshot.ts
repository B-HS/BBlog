import { mkdir, writeFile } from 'node:fs/promises'
import { join, relative, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { chromium, type Browser } from 'playwright'
import { z } from 'zod'
import { MOCK_SCREEN_KEYS, MOCK_SCREENS, type MockScreenEntry } from '../lib/mock/mock-screens.constant'

const DEFAULT_BASE_URL = 'http://localhost:3100'
const DEFAULT_WIDTHS = [380, 1280, 2560]
const DEFAULT_THEMES = ['dark', 'light'] as const
const DEFAULT_CONCURRENCY = 4
const DEFAULT_OUT = 'screenshots'
const REPORT_FILE_NAME = 'report.json'
const HEIGHT_BY_WIDTH: Record<number, number> = { 380: 800, 768: 1024, 1024: 768, 1280: 900, 1920: 1080, 2560: 1440, 3840: 2160 }
const FALLBACK_HEIGHT = 900
const MOBILE_BREAKPOINT = 768
const HEADER_HEIGHT = { mobile: 40, desktop: 44 }
const PAGE_BAR_HEIGHT = 40
const HEIGHT_TOLERANCE = 0.5
const NAVIGATION_TIMEOUT_MS = 60_000
const ACTION_TIMEOUT_MS = 5_000
const NETWORK_IDLE_TIMEOUT_MS = 4_000
const SETTLE_MS = 150
const ACTION_SETTLE_MS = 200
const ID_DIGITS = 2
const LOCAL_PROTOCOLS = new Set(['data:', 'blob:', 'about:'])
const HEADER_SELECTOR = "[data-slot='site-header'], header[data-sticky-chrome='header']"
const PAGE_BAR_SELECTOR = "[data-slot='page-bar']"
const DEV_ONLY_NOT_FOUND_LOGS = ['Encountered a script tag while rendering React component', "Failed to execute 'measure' on 'Performance'"]

type Theme = (typeof DEFAULT_THEMES)[number]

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
const BELOW_XL = [380, 768, 1024]
const ABOVE_LG = [1280, 2560]
const COMMON = [380, 1280]

const INTERACTION_STEPS: Record<number, readonly InteractionStep[]> = {
    9: [
        { name: 'tag-picker-open', actions: [click("[data-picker-trigger='article-tags']")], widths: COMMON },
        { name: 'category-nextjs', actions: [click("[data-slot='article-category-cell'][data-category-id='2']")], widths: COMMON },
    ],
    10: [{ name: 'status-draft', actions: [click("[data-filter='article-status'] [data-status='draft']")], widths: COMMON }],
    12: [{ name: 'tag-picker-selected', actions: [click("[data-picker-trigger='article-tags']")], widths: COMMON }],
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
        { name: 'tab-settings', actions: [click("[data-slot='editor-tab-settings']")], widths: BELOW_XL },
        { name: 'publish-invalid', actions: [click("[data-slot='editor-save-publish']")], widths: COMMON },
        { name: 'category-combobox-open', actions: [click('button#editor-category')], widths: ABOVE_LG },
    ],
    51: [{ name: 'tab-settings', actions: [click("[data-slot='editor-tab-settings']")], widths: BELOW_XL }],
    56: [
        { name: 'tab-settings', actions: [click("[data-slot='editor-tab-settings']")], widths: BELOW_XL },
        { name: 'tab-preview', actions: [click("[data-slot='editor-tab-preview']")], widths: NARROW_TABLET },
        { name: 'tag-combobox-open', actions: [click('button#editor-tags')], widths: ABOVE_LG },
        { name: 'image-tile-menu', actions: [click("[data-slot='editor-image-tile']")], widths: ABOVE_LG },
        { name: 'post-delete-dialog', actions: [click("[data-slot='editor-post-delete']")], widths: ABOVE_LG },
        {
            name: 'image-tile-menu-mobile',
            actions: [click("[data-slot='editor-tab-settings']"), click("[data-slot='editor-image-tile']")],
            widths: NARROW_TABLET,
        },
    ],
    57: [{ name: 'tab-preview', actions: [click("[data-slot='editor-tab-preview']")], widths: NARROW_TABLET }],
    65: [{ name: 'retry', actions: [click("[data-slot='login-error-actions'] button"), wait(1200)], widths: COMMON }],
}

type Capture = { entry: MockScreenEntry; width: number; theme: Theme; step: InteractionStep | null }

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
    widths: z.string().default(DEFAULT_WIDTHS.join(',')).transform(toNumberList).pipe(z.array(z.number().int().positive()).min(1)),
    themes: z
        .string()
        .default(DEFAULT_THEMES.join(','))
        .transform(toList)
        .pipe(z.array(z.enum(DEFAULT_THEMES)).min(1)),
    out: z.string().min(1).default(DEFAULT_OUT),
    base: z.url().default(DEFAULT_BASE_URL),
    concurrency: z.coerce.number().int().min(1).max(16).default(DEFAULT_CONCURRENCY),
    noShots: z.boolean().default(false),
    noSteps: z.boolean().default(false),
})

const { values } = parseArgs({
    options: {
        'ids': { type: 'string' },
        'screens': { type: 'string' },
        'widths': { type: 'string' },
        'themes': { type: 'string' },
        'out': { type: 'string' },
        'base': { type: 'string' },
        'concurrency': { type: 'string' },
        'no-shots': { type: 'boolean' },
        'no-steps': { type: 'boolean' },
    },
    strict: true,
})

const args = argsSchema.parse({ ...values, noShots: values['no-shots'], noSteps: values['no-steps'] })
const baseOrigin = new URL(args.base).origin
const outDir = resolve(args.out)

const selectedEntries = MOCK_SCREENS.filter(
    (entry) => (args.ids === undefined || args.ids.includes(entry.id)) && (args.screens === undefined || args.screens.includes(entry.screen)),
)

const toFileName = ({ entry, width, theme, step }: Capture) => {
    const variant = step ? `${entry.variant}-${step.name}` : entry.variant

    return `${String(entry.id).padStart(ID_DIGITS, '0')}-${variant}--${width}--${theme}.png`
}

const buildCaptures = () =>
    selectedEntries.flatMap((entry) => {
        const steps = args.noSteps ? [] : (INTERACTION_STEPS[entry.id] ?? [])
        const pageCaptures = args.widths.flatMap((width) => args.themes.map((theme) => ({ entry, width, theme, step: null })))
        const stepCaptures = steps.flatMap((step) =>
            args.widths
                .filter((width) => step.widths === undefined || step.widths.includes(width))
                .flatMap((width) =>
                    args.themes
                        .filter((theme) => step.themes === undefined || step.themes.includes(theme))
                        .map((theme) => ({ entry, width, theme, step })),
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

const runAction = async (page: Awaited<ReturnType<Awaited<ReturnType<Browser['newContext']>>['newPage']>>, action: StepAction) => {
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

const runCapture = async (browser: Browser, capture: Capture) => {
    const { entry, width, theme, step } = capture
    const targetUrl = new URL(entry.url, args.base).href
    const expectedHeaderHeight = width < MOBILE_BREAKPOINT ? HEADER_HEIGHT.mobile : HEADER_HEIGHT.desktop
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
        width,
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
        file: null,
        error: null,
        failures: [],
    }
    const context = await browser.newContext({
        viewport: { width, height: HEIGHT_BY_WIDTH[width] ?? FALLBACK_HEIGHT },
        deviceScaleFactor: 1,
        colorScheme: theme,
        reducedMotion: 'reduce',
    })

    try {
        const page = await context.newPage()

        await page.route('**/*', async (route) => {
            const requestUrl = new URL(route.request().url())
            const isLocal = requestUrl.origin === baseOrigin || LOCAL_PROTOCOLS.has(requestUrl.protocol)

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

        const response = await page.goto(targetUrl, { waitUntil: 'load', timeout: NAVIGATION_TIMEOUT_MS })

        result.status = response?.status() ?? null
        await page.evaluate(async () => {
            await document.fonts.ready
        })
        await page.waitForLoadState('networkidle', { timeout: NETWORK_IDLE_TIMEOUT_MS }).catch(() => undefined)

        for (const action of step?.actions ?? []) {
            await runAction(page, action)
        }

        await page.waitForTimeout(SETTLE_MS)

        const measurement = await page.evaluate(measurePage, { header: HEADER_SELECTOR, pageBar: PAGE_BAR_SELECTOR })

        result.overflowX = measurement.overflowX
        result.headerHeight = measurement.headerHeight
        result.pageBarHeights = measurement.pageBarHeights
        result.h1Count = measurement.h1Count

        if (!args.noShots) {
            await mkdir(join(outDir, entry.screen), { recursive: true })
            await page.screenshot({ path: filePath, fullPage: step ? (step.isFullPage ?? false) : true })
            result.file = relative(process.cwd(), filePath)
        }
    } catch (error) {
        result.error = error instanceof Error ? error.message.split('\n')[0] : String(error)
    } finally {
        await context.close()
    }

    return result
}

const collectFailures = (result: CaptureResult) => {
    const failures: string[] = []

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

const printTable = (results: readonly CaptureResult[]) => {
    const header = ['#', 'variant', 'width', 'theme', 'status', 'overflowX', 'header', 'page-bar', 'console', 'external', 'h1', 'result']
    const rows = results.map((result) => [
        String(result.id).padStart(ID_DIGITS, '0'),
        result.variant,
        String(result.width),
        result.theme,
        formatNumber(result.status),
        formatNumber(result.overflowX),
        formatNumber(result.headerHeight),
        result.pageBarHeights.length === 0 ? '-' : result.pageBarHeights.map(formatNumber).join('/'),
        String(result.consoleErrors.length),
        String(result.blockedRequests.length),
        formatNumber(result.h1Count),
        result.failures.length === 0 ? 'ok' : 'FAIL',
    ])
    const widths = header.map((title, column) => Math.max(title.length, ...rows.map((row) => row[column]?.length ?? 0)))
    const toLine = (cells: readonly string[]) => cells.map((cell, column) => cell.padEnd(widths[column] ?? 0)).join('  ')

    console.log(toLine(header))
    console.log(widths.map((width) => '-'.repeat(width)).join('  '))
    rows.forEach((row) => console.log(toLine(row)))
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
        results.sort((a, b) => a.id - b.id || a.width - b.width || a.theme.localeCompare(b.theme) || (a.step ?? '').localeCompare(b.step ?? ''))

        printTable(results)

        const failed = results.filter((result) => result.failures.length > 0)
        const elapsedSeconds = Math.round((Date.now() - startedAt) / 100) / 10

        failed.forEach((result) => {
            console.log(
                `FAIL ${String(result.id).padStart(ID_DIGITS, '0')} ${result.variant} ${result.width} ${result.theme}: ${result.failures.join('; ')}`,
            )
            result.consoleErrors.slice(0, 3).forEach((message) => console.log(`    console: ${message}`))
            result.blockedRequests.slice(0, 3).forEach((requestUrl) => console.log(`    external: ${requestUrl}`))
        })
        console.log(
            `captures ${results.length}, failed ${failed.length}, ${elapsedSeconds}s${args.noShots ? ', no screenshots' : `, out ${relative(process.cwd(), outDir) || '.'}`}`,
        )

        await mkdir(outDir, { recursive: true })
        await writeFile(
            join(outDir, REPORT_FILE_NAME),
            JSON.stringify(
                {
                    generatedAt: new Date().toISOString(),
                    base: args.base,
                    options: {
                        ids: args.ids,
                        screens: args.screens,
                        widths: args.widths,
                        themes: args.themes,
                        noShots: args.noShots,
                        noSteps: args.noSteps,
                    },
                    totals: { captures: results.length, failed: failed.length },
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
