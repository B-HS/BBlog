import { mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { chromium } from 'playwright'
import { z } from 'zod'
import { MOCK_VIEWERS } from '../lib/mock/variant.constant'
import { MOCK_API_ORIGIN, MOCK_VIEWER_COOKIE } from '../mock-api/mock-api.constant'
import { DEV_OVERLAY_HIDDEN_STYLE } from './capture.constant'
import { formatHorizontalDouble } from './line-audit/format-horizontal-double'
import { formatLineMismatch } from './line-audit/format-line-mismatch'
import { formatOpenLineEnd } from './line-audit/format-open-line-end'
import { LINE_AUDIT_THRESHOLD_PX } from './line-audit/line-audit.constant'
import { readBottomGap } from './line-audit/read-bottom-gap'
import { runLineAudit } from './line-audit/run-line-audit'

const DEFAULT_BASE_URL = 'http://localhost:3100'
const DEFAULT_WIDTH = 1280
const DEFAULT_HEIGHT = 900
const CLICK_SETTLE_MS = 200
const LOCAL_PROTOCOLS = new Set(['data:', 'blob:', 'about:'])
const DECIMAL_SCALE = 10

const shotArgsSchema = z.object({
    url: z.string().startsWith('/'),
    base: z.url().default(DEFAULT_BASE_URL),
    viewer: z.enum(MOCK_VIEWERS).optional(),
    apiOrigin: z.url().default(MOCK_API_ORIGIN),
    width: z.coerce.number().int().positive().default(DEFAULT_WIDTH),
    height: z.coerce.number().int().positive().default(DEFAULT_HEIGHT),
    theme: z.enum(['dark', 'light']).default('dark'),
    out: z.string().min(1),
    full: z.boolean().default(false),
    click: z.array(z.string().min(1)).default([]),
    wait: z.coerce.number().int().nonnegative().default(800),
    auditLines: z.boolean().default(false),
    lineThreshold: z.coerce.number().positive().default(LINE_AUDIT_THRESHOLD_PX),
    listLines: z.boolean().default(false),
})

const { values } = parseArgs({
    options: {
        'url': { type: 'string' },
        'base': { type: 'string' },
        'viewer': { type: 'string' },
        'api-origin': { type: 'string' },
        'width': { type: 'string' },
        'height': { type: 'string' },
        'theme': { type: 'string' },
        'out': { type: 'string' },
        'full': { type: 'boolean' },
        'click': { type: 'string', multiple: true },
        'wait': { type: 'string' },
        'audit-lines': { type: 'boolean' },
        'line-threshold': { type: 'string' },
        'list-lines': { type: 'boolean' },
    },
    strict: true,
})

const args = shotArgsSchema.parse({
    ...values,
    auditLines: values['audit-lines'],
    lineThreshold: values['line-threshold'],
    listLines: values['list-lines'],
    apiOrigin: values['api-origin'],
})
const baseOrigin = new URL(args.base).origin
const apiOrigin = new URL(args.apiOrigin).origin
const targetUrl = new URL(args.url, args.base).href
const outPath = resolve(args.out)

const blockedRequests: string[] = []
const consoleErrors: string[] = []

const formatPx = (value: number) => String(Math.round(value * DECIMAL_SCALE) / DECIMAL_SCALE)

const browser = await chromium.launch()

try {
    const context = await browser.newContext({
        viewport: { width: args.width, height: args.height },
        deviceScaleFactor: 1,
        colorScheme: args.theme,
        reducedMotion: 'reduce',
    })
    if (args.viewer) await context.addCookies([{ name: MOCK_VIEWER_COOKIE, value: args.viewer, url: args.base }])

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
        if (message.type() === 'error') {
            consoleErrors.push(message.text())
        }
    })
    page.on('pageerror', (error) => consoleErrors.push(error.message))

    const response = await page.goto(targetUrl, { waitUntil: 'load' })
    await page.evaluate(async () => {
        await document.fonts.ready
    })
    await page.addStyleTag({ content: DEV_OVERLAY_HIDDEN_STYLE })

    for (const selector of args.click) {
        await page.locator(selector).first().click()
        await page.waitForTimeout(CLICK_SETTLE_MS)
    }

    if (args.wait > 0) {
        await page.waitForTimeout(args.wait)
    }

    const overflowX = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    const audit = args.auditLines ? await runLineAudit(page, args.lineThreshold) : null
    const lineAudit = audit?.summary ?? null

    await mkdir(dirname(outPath), { recursive: true })
    const png = await page.screenshot({ path: outPath, fullPage: args.full })
    const bottomGap = args.full ? null : await readBottomGap(page, png)

    console.log(`url: ${targetUrl}`)
    console.log(`status: ${response?.status() ?? 'none'}`)
    console.log(`viewport: ${args.width}x${args.height} ${args.theme}${args.full ? ' full' : ''}`)
    console.log(`viewer cookie: ${args.viewer ?? '(none)'}`)
    console.log(`overflowX: ${overflowX}`)
    console.log(`consoleErrors: ${consoleErrors.length}`)
    consoleErrors.forEach((message) => console.log(`  - ${message}`))
    console.log(`blockedExternalRequests: ${blockedRequests.length}`)
    blockedRequests.forEach((requestUrl) => console.log(`  - ${requestUrl}`))

    if (bottomGap) {
        console.log(
            bottomGap.isScrollable
                ? `bottomGap: - (document ${bottomGap.documentHeight}px scrolls past viewport ${bottomGap.viewportHeight}px)`
                : `bottomGap: ${bottomGap.bottomGapPx ?? 'unknown'}px, topGap in the same region: ${bottomGap.topGapPx ?? 'unknown'}px (chrome ends at ${bottomGap.contentTop}px, document ${bottomGap.documentHeight}px, viewport ${bottomGap.viewportHeight}px)`,
        )
    }

    if (lineAudit) {
        const nearCount = lineAudit.mismatches.filter((mismatch) => mismatch.kind === 'near').length
        const doubleCount = lineAudit.mismatches.length - nearCount + lineAudit.horizontalDoubles.length

        console.log(
            `lines: ${lineAudit.lineCount} vertical and ${lineAudit.horizontalLineCount} horizontal collected, ${nearCount} near (< ${lineAudit.thresholdPx}px), ${doubleCount} double, ${lineAudit.openEnds.length} open ends, ${lineAudit.exceptionHits.length} excepted, visible height ${lineAudit.visibleHeightPx}px`,
        )
        lineAudit.mismatches.forEach((mismatch) => formatLineMismatch(mismatch, '  ').forEach((line) => console.log(line)))
        lineAudit.horizontalDoubles.forEach((double) => formatHorizontalDouble(double, '  ').forEach((line) => console.log(line)))
        lineAudit.openEnds.forEach((openEnd) => formatOpenLineEnd(openEnd, '  ').forEach((line) => console.log(line)))
        lineAudit.exceptionHits.forEach((hit) => console.log(`  excepted ${hit.name}: x=${formatPx(hit.x)} ${hit.source}`))

        if (args.listLines) {
            audit?.lines.forEach((line) =>
                console.log(
                    `  line x=${formatPx(line.x)} y=${formatPx(line.top)}-${formatPx(line.bottom)}${line.isStickyChrome ? ' [sticky]' : ''} ${line.kinds.join('+')} ${line.sources.join(' | ')}`,
                ),
            )
            audit?.horizontalLines.forEach((line) =>
                console.log(
                    `  line y=${formatPx(line.y)} x=${formatPx(line.left)}-${formatPx(line.right)}${line.isStickyChrome ? ' [sticky]' : ''} ${line.kinds.join('+')} ${line.sources.join(' | ')}`,
                ),
            )
        }
    }

    console.log(`saved: ${outPath}`)
    process.exitCode = lineAudit && lineAudit.mismatches.length + lineAudit.horizontalDoubles.length + lineAudit.openEnds.length > 0 ? 1 : 0
} finally {
    await browser.close()
}
