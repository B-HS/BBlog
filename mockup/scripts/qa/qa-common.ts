import { mkdir, writeFile } from 'node:fs/promises'
import { join, relative, resolve } from 'node:path'
import { z } from 'zod'
import type { MockViewer } from '../../lib/mock/variant.constant'
import { MOCK_API_ORIGIN, MOCK_VIEWER_COOKIE } from '../../mock-api/mock-api.constant'

export const QA_DEFAULT_BASE_URL = 'http://localhost:3000'
export const QA_DEFAULT_OUT_DIR = 'screenshots/qa'

export const qaOptionsSchema = z.object({
    base: z.url().default(QA_DEFAULT_BASE_URL),
    api: z.url().default(MOCK_API_ORIGIN),
    out: z.string().min(1).default(QA_DEFAULT_OUT_DIR),
})

export const QA_OPTION_DEFINITIONS = {
    base: { type: 'string' },
    api: { type: 'string' },
    out: { type: 'string' },
} as const

type QaCheck = { group: string; label: string; status: 'pass' | 'fail' | 'skip'; detail: string }

const HTML_ESCAPE: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;' }
const HTML_SPECIAL_PATTERN = /[&<>"']/g
const MAX_DETAIL_LENGTH = 300

export const escapeHtml = (value: string) => value.replace(HTML_SPECIAL_PATTERN, (character) => HTML_ESCAPE[character] ?? character)

export const containsText = (source: string, text: string) => source.includes(text) || source.includes(escapeHtml(text))

export const createQaReport = (name: string, outDir: string) => {
    const checks: QaCheck[] = []

    const record = (group: string, label: string, status: QaCheck['status'], detail: string) => {
        checks.push({ group, label, status, detail: detail.slice(0, MAX_DETAIL_LENGTH) })
    }

    return {
        check: (group: string, label: string, isOk: boolean, detail = '') => {
            record(group, label, isOk ? 'pass' : 'fail', detail)
            return isOk
        },
        skip: (group: string, label: string, reason: string) => record(group, label, 'skip', reason),
        finish: async () => {
            const failed = checks.filter((check) => check.status === 'fail')
            const skipped = checks.filter((check) => check.status === 'skip')

            checks.forEach((check) => {
                const mark = { pass: 'ok  ', fail: 'FAIL', skip: 'skip' }[check.status]
                console.log(`${mark}  [${check.group}] ${check.label}${check.status === 'pass' || !check.detail ? '' : ` — ${check.detail}`}`)
            })

            const reportPath = resolve(outDir, `${name}.json`)
            await mkdir(resolve(outDir), { recursive: true })
            await writeFile(reportPath, JSON.stringify({ name, generatedAt: new Date().toISOString(), checks }, null, 2))
            console.log(
                `${name}: ${checks.length} checks, ${failed.length} failed, ${skipped.length} skipped, report ${relative(process.cwd(), reportPath) || reportPath}`,
            )
            process.exitCode = failed.length > 0 ? 1 : 0
        },
    }
}

export type QaReport = ReturnType<typeof createQaReport>

export const createViewerCookie = (viewer: MockViewer) => `${MOCK_VIEWER_COOKIE}=${viewer}`

export const requestPage = async (base: string, path: string, { viewer = 'guest', userAgent }: { viewer?: MockViewer; userAgent?: string } = {}) => {
    const headers = new Headers({ Cookie: createViewerCookie(viewer) })
    if (userAgent) headers.set('User-Agent', userAgent)

    try {
        const response = await fetch(new URL(path, base), { headers, redirect: 'manual' })
        const contentType = response.headers.get('content-type') ?? ''
        const isText = !contentType.startsWith('image/')

        return {
            status: response.status,
            headers: response.headers,
            body: isText ? await response.text() : '',
            bytes: isText ? new Uint8Array() : new Uint8Array(await response.arrayBuffer()),
            error: null,
        }
    } catch (error) {
        return { status: 0, headers: new Headers(), body: '', bytes: new Uint8Array(), error: error instanceof Error ? error.message : String(error) }
    }
}

export const controlMock = async (api: string, path: string) => {
    const response = await fetch(new URL(path, api))
    const body: unknown = await response.json()

    return { status: response.status, body }
}

export const isServerReachable = async (url: string) => {
    try {
        await fetch(url, { redirect: 'manual' })
        return true
    } catch {
        return false
    }
}

export const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export const toOutPath = (outDir: string, ...segments: string[]) => join(resolve(outDir), ...segments)
