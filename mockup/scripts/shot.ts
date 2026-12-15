import { mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { chromium } from 'playwright'
import { z } from 'zod'

const DEFAULT_BASE_URL = 'http://localhost:3100'
const DEFAULT_WIDTH = 1280
const DEFAULT_HEIGHT = 900
const CLICK_SETTLE_MS = 200
const LOCAL_PROTOCOLS = new Set(['data:', 'blob:', 'about:'])

const shotArgsSchema = z.object({
    url: z.string().startsWith('/'),
    base: z.url().default(DEFAULT_BASE_URL),
    width: z.coerce.number().int().positive().default(DEFAULT_WIDTH),
    height: z.coerce.number().int().positive().default(DEFAULT_HEIGHT),
    theme: z.enum(['dark', 'light']).default('dark'),
    out: z.string().min(1),
    full: z.boolean().default(false),
    click: z.array(z.string().min(1)).default([]),
    wait: z.coerce.number().int().nonnegative().default(800),
})

const { values } = parseArgs({
    options: {
        url: { type: 'string' },
        base: { type: 'string' },
        width: { type: 'string' },
        height: { type: 'string' },
        theme: { type: 'string' },
        out: { type: 'string' },
        full: { type: 'boolean' },
        click: { type: 'string', multiple: true },
        wait: { type: 'string' },
    },
    strict: true,
})

const args = shotArgsSchema.parse(values)
const baseOrigin = new URL(args.base).origin
const targetUrl = new URL(args.url, args.base).href
const outPath = resolve(args.out)

const blockedRequests: string[] = []
const consoleErrors: string[] = []

const browser = await chromium.launch()

try {
    const context = await browser.newContext({
        viewport: { width: args.width, height: args.height },
        deviceScaleFactor: 1,
        colorScheme: args.theme,
        reducedMotion: 'reduce',
    })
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
        if (message.type() === 'error') {
            consoleErrors.push(message.text())
        }
    })
    page.on('pageerror', (error) => consoleErrors.push(error.message))

    const response = await page.goto(targetUrl, { waitUntil: 'load' })
    await page.evaluate(async () => {
        await document.fonts.ready
    })

    for (const selector of args.click) {
        await page.locator(selector).first().click()
        await page.waitForTimeout(CLICK_SETTLE_MS)
    }

    if (args.wait > 0) {
        await page.waitForTimeout(args.wait)
    }

    const overflowX = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

    await mkdir(dirname(outPath), { recursive: true })
    await page.screenshot({ path: outPath, fullPage: args.full })

    console.log(`url: ${targetUrl}`)
    console.log(`status: ${response?.status() ?? 'none'}`)
    console.log(`viewport: ${args.width}x${args.height} ${args.theme}${args.full ? ' full' : ''}`)
    console.log(`overflowX: ${overflowX}`)
    console.log(`consoleErrors: ${consoleErrors.length}`)
    consoleErrors.forEach((message) => console.log(`  - ${message}`))
    console.log(`blockedExternalRequests: ${blockedRequests.length}`)
    blockedRequests.forEach((requestUrl) => console.log(`  - ${requestUrl}`))
    console.log(`saved: ${outPath}`)
} finally {
    await browser.close()
}
