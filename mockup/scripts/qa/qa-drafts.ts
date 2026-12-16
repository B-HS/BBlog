import { parseArgs } from 'node:util'
import { chromium, type Browser, type BrowserContext, type Page } from 'playwright'
import { z } from 'zod'
import type { MockViewer } from '../../lib/mock/variant.constant'
import { MOCK_VIEWER_COOKIE } from '../../mock-api/mock-api.constant'
import { MOCK_POST_ID } from '../../mock-api/seed/mock-seed.constant'
import { containsText, controlMock, createQaReport, isServerReachable, QA_OPTION_DEFINITIONS, qaOptionsSchema, requestPage, sleep } from './qa-common'

type ScenarioStep = (label: string, action: () => Promise<string | void>) => Promise<void>

const EDITOR_SELECTOR = {
    TITLE: '#editor-title',
    BODY: '#editor-body',
    DIALOG: "[role='alertdialog']",
} as const

const EDITOR_TEXT = {
    SAVED: /저장됨 \d{2}:\d{2}/,
    CONFLICT: '다른 곳에서 이 글이 바뀌었습니다',
    OVERWRITE: '내 내용으로 덮어쓰기',
    DISCARD_DRAFT: '작업본 버리기',
    DISCARD_CONFIRM: /^(작업본 )?버리기$/,
    RESTORE: '복원',
    PUBLISH_CHANGES: '변경 발행',
    SCHEDULE_MODE: '예약',
    SCHEDULE_PUBLISH: '예약 발행',
    SCHEDULE_CHANGE: '예약 변경',
    SCHEDULE_CANCEL: '예약 취소',
    SAVE_FAILED: '저장 실패',
} as const

const EDITOR_VIEWPORT = { width: 1920, height: 1080 }
const SELECTOR_TIMEOUT_MS = 10_000
const AUTOSAVE_TIMEOUT_MS = 20_000
const PUBLISH_TIMEOUT_MS = 15_000
const POLL_INTERVAL_MS = 500
const BACKUP_SETTLE_MS = 3_000
const EDIT_PATH_PATTERN = /\/edit\/(\d+)$/
const SCENARIO_STOPPED = Symbol('scenario-stopped')

const { values } = parseArgs({ options: QA_OPTION_DEFINITIONS, strict: true })
const options = qaOptionsSchema.parse(values)
const report = createQaReport('qa-drafts', options.out)
const stamp = new Date().toISOString().slice(11, 19)

const editorStateSchema = z.object({
    data: z.object({
        post: z.object({ title: z.string(), description: z.string(), status: z.string(), publishedAt: z.string().nullable() }),
        draft: z.object({ title: z.string(), description: z.string(), revision: z.number() }).nullable(),
        revision: z.string(),
    }),
})
const detailSchema = z.object({ data: z.object({ post: z.object({ title: z.string(), description: z.string() }) }) })

const fetchApiJson = async (path: string, viewer: MockViewer) => {
    const response = await fetch(new URL(path, options.api), { headers: { Cookie: `${MOCK_VIEWER_COOKIE}=${viewer}` } })
    const body: unknown = await response.json()

    return body
}

const readEditorState = async (postId: number) => {
    const parsed = editorStateSchema.safeParse(await fetchApiJson(`/api/blog/admin/posts/${postId}`, 'admin'))
    return parsed.success ? parsed.data.data : null
}

const readPublicDetail = async (postId: number) => {
    const parsed = detailSchema.safeParse(await fetchApiJson(`/api/blog/posts/${postId}`, 'guest'))
    return parsed.success ? parsed.data.data.post : null
}

const waitUntil = async (description: string, isDone: () => Promise<boolean>, timeoutMs: number) => {
    const deadline = Date.now() + timeoutMs
    while (Date.now() < deadline) {
        if (await isDone()) return
        await sleep(POLL_INTERVAL_MS)
    }
    throw new Error(`${timeoutMs}ms 안에 ${description}`)
}

const createAdminContext = async (browser: Browser) => {
    const context = await browser.newContext({ viewport: EDITOR_VIEWPORT })
    await context.addCookies([{ name: MOCK_VIEWER_COOKIE, value: 'admin', url: options.base }])
    return context
}

const openEditor = async (context: BrowserContext, path: string) => {
    const page = await context.newPage()
    const response = await page.goto(new URL(path, options.base).href, { waitUntil: 'load' })
    if (response?.status() !== 200) throw new Error(`${path} status ${response?.status() ?? '-'}`)

    try {
        await page.locator(EDITOR_SELECTOR.TITLE).waitFor({ state: 'visible', timeout: SELECTOR_TIMEOUT_MS })
    } catch {
        throw new Error(`${path} 에서 ${EDITOR_SELECTOR.TITLE} 를 ${SELECTOR_TIMEOUT_MS}ms 안에 찾지 못함(편집기 미구현?)`)
    }

    return page
}

const appendToBody = async (page: Page, text: string) => {
    const body = page.locator(EDITOR_SELECTOR.BODY)
    await body.click({ timeout: SELECTOR_TIMEOUT_MS })
    await page.keyboard.press('ControlOrMeta+End')
    await page.keyboard.type(`\n${text}`)
}

const clickButton = async (page: Page, name: string | RegExp) => {
    await page
        .getByRole('button', { name, exact: typeof name === 'string' })
        .first()
        .click({ timeout: SELECTOR_TIMEOUT_MS })
}

const confirmDialog = async (page: Page, name: string | RegExp) => {
    const dialog = page.locator(EDITOR_SELECTOR.DIALOG)
    await dialog.waitFor({ state: 'visible', timeout: SELECTOR_TIMEOUT_MS })
    await dialog.getByRole('button', { name }).click({ timeout: SELECTOR_TIMEOUT_MS })
}

const runScenario = async (name: string, browser: Browser, scenario: (step: ScenarioStep, browser: Browser) => Promise<void>) => {
    await controlMock(options.api, '/__mock/reset')
    const step: ScenarioStep = async (label, action) => {
        try {
            const detail = await action()
            report.check(name, label, true, detail ?? '')
        } catch (error) {
            report.check(name, label, false, error instanceof Error ? error.message.split('\n')[0] : String(error))
            throw SCENARIO_STOPPED
        }
    }

    try {
        await scenario(step, browser)
    } catch (error) {
        if (error !== SCENARIO_STOPPED) report.check(name, '시나리오', false, error instanceof Error ? error.message : String(error))
    } finally {
        await controlMock(options.api, '/__mock/fail?clear')
    }
}

const autosaveNewPost = async (step: ScenarioStep, browser: Browser) => {
    const context = await createAdminContext(browser)
    const title = `QA 자동 저장 ${stamp}`

    try {
        await step('/write 편집기 열림', async () => {
            await openEditor(context, '/write')
        })
        const page = context.pages()[0]
        if (!page) return

        await step('제목 · 본문 입력', async () => {
            await page.locator(EDITOR_SELECTOR.TITLE).fill(title)
            await appendToBody(page, `자동 저장 본문 ${stamp}`)
        })
        await step('첫 자동 저장 뒤 주소가 /edit/{id} 로 바뀜', async () => {
            await page.waitForURL(EDIT_PATH_PATTERN, { timeout: AUTOSAVE_TIMEOUT_MS })
            return page.url()
        })
        const postId = Number(EDIT_PATH_PATTERN.exec(page.url())?.[1])
        await step('API 에 초안이 저장됨', async () => {
            const state = await readEditorState(postId)
            if (state?.post.title !== title || state.post.status !== 'draft')
                throw new Error(`title=${state?.post.title}, status=${state?.post.status}`)
            return `postId ${postId}`
        })
        await step('저장 표시 "저장됨 HH:mm"', async () => {
            await page.getByText(EDITOR_TEXT.SAVED).first().waitFor({ state: 'visible', timeout: SELECTOR_TIMEOUT_MS })
        })
    } finally {
        await context.close()
    }
}

const reviseAndPublish = async (step: ScenarioStep, browser: Browser) => {
    const context = await createAdminContext(browser)
    const marker = `QA 작업본 문장 ${stamp}`
    const postId = MOCK_POST_ID.REVISING

    try {
        await step(`/edit/${postId} 편집기 열림`, async () => {
            await openEditor(context, `/edit/${postId}`)
        })
        const page = context.pages()[0]
        if (!page) return

        await step('본문 끝에 문장 추가', () => appendToBody(page, marker))
        await step('자동 저장이 작업본에 들어감', async () => {
            await waitUntil(
                '작업본에 문장이 저장되지 않음',
                async () => (await readEditorState(postId))?.draft?.description.includes(marker) === true,
                AUTOSAVE_TIMEOUT_MS,
            )
        })
        await step('공개 API 상세는 그대로', async () => {
            if ((await readPublicDetail(postId))?.description.includes(marker)) throw new Error('작업본 문장이 공개 상세에 보임')
        })
        await step('앱 공개 상세는 그대로', async () => {
            const html = (await requestPage(options.base, `/article/${postId}`)).body
            if (containsText(html, marker)) throw new Error('작업본 문장이 /article 에 보임')
        })
        await step(`'${EDITOR_TEXT.PUBLISH_CHANGES}' 클릭`, () => clickButton(page, EDITOR_TEXT.PUBLISH_CHANGES))
        await step('공개 API 상세에 반영 · 작업본 삭제', async () => {
            await waitUntil(
                '변경 발행이 반영되지 않음',
                async () =>
                    (await readPublicDetail(postId))?.description.includes(marker) === true && (await readEditorState(postId))?.draft === null,
                PUBLISH_TIMEOUT_MS,
            )
        })
        await step('앱 공개 상세에 반영', async () => {
            await waitUntil(
                '/article 에 반영되지 않음',
                async () => containsText((await requestPage(options.base, `/article/${postId}`)).body, marker),
                PUBLISH_TIMEOUT_MS,
            )
        })
    } finally {
        await context.close()
    }
}

const resolveConflict = async (step: ScenarioStep, browser: Browser) => {
    const first = await createAdminContext(browser)
    const second = await createAdminContext(browser)
    const postId = MOCK_POST_ID.REVISING
    const secondMarker = `QA 충돌 B ${stamp}`

    try {
        await step('두 편집기 열림', async () => {
            await openEditor(first, `/edit/${postId}`)
            await openEditor(second, `/edit/${postId}`)
        })
        const firstPage = first.pages()[0]
        const secondPage = second.pages()[0]
        if (!firstPage || !secondPage) return

        const revisionBefore = (await readEditorState(postId))?.revision
        await step('A 가 먼저 자동 저장', async () => {
            await appendToBody(firstPage, `QA 충돌 A ${stamp}`)
            await waitUntil(
                'A 의 저장이 일어나지 않음',
                async () => (await readEditorState(postId))?.revision !== revisionBefore,
                AUTOSAVE_TIMEOUT_MS,
            )
        })
        await step(`B 저장이 409 → '${EDITOR_TEXT.CONFLICT}'`, async () => {
            await appendToBody(secondPage, secondMarker)
            await secondPage.getByText(EDITOR_TEXT.CONFLICT).first().waitFor({ state: 'visible', timeout: AUTOSAVE_TIMEOUT_MS })
        })
        await step(`'${EDITOR_TEXT.OVERWRITE}' → B 내용이 저장됨`, async () => {
            await clickButton(secondPage, EDITOR_TEXT.OVERWRITE)
            await waitUntil(
                '덮어쓰기가 저장되지 않음',
                async () => (await readEditorState(postId))?.draft?.description.includes(secondMarker) === true,
                AUTOSAVE_TIMEOUT_MS,
            )
        })
    } finally {
        await first.close()
        await second.close()
    }
}

const discardWorkingCopy = async (step: ScenarioStep, browser: Browser) => {
    const context = await createAdminContext(browser)
    const postId = MOCK_POST_ID.REVISING

    try {
        await step(`/edit/${postId} 편집기 열림(작업본 있음)`, async () => {
            await openEditor(context, `/edit/${postId}`)
            if (!(await readEditorState(postId))?.draft) throw new Error('시작 상태에 작업본이 없음')
        })
        const page = context.pages()[0]
        if (!page) return

        await step(`'${EDITOR_TEXT.DISCARD_DRAFT}' → 확인`, async () => {
            await clickButton(page, EDITOR_TEXT.DISCARD_DRAFT)
            await confirmDialog(page, EDITOR_TEXT.DISCARD_CONFIRM)
        })
        await step('API 작업본 삭제', async () => {
            await waitUntil('작업본이 남아 있음', async () => (await readEditorState(postId))?.draft === null, PUBLISH_TIMEOUT_MS)
        })
        await step('편집기가 공개본으로 다시 채워짐', async () => {
            const publicTitle = (await readEditorState(postId))?.post.title ?? ''
            await waitUntil(
                '제목이 공개본과 다름',
                async () => (await page.locator(EDITOR_SELECTOR.TITLE).inputValue()) === publicTitle,
                SELECTOR_TIMEOUT_MS,
            )
        })
    } finally {
        await context.close()
    }
}

const restoreLocalBackup = async (step: ScenarioStep, browser: Browser) => {
    const context = await createAdminContext(browser)
    const postId = MOCK_POST_ID.DRAFT
    const marker = `QA 로컬 백업 ${stamp}`

    try {
        await controlMock(options.api, `/__mock/fail?path=/api/blog/posts/${postId}/draft&method=PUT&status=500&times=0`)
        await step(`/edit/${postId} 편집기 열림(저장 실패 주입)`, async () => {
            await openEditor(context, `/edit/${postId}`)
        })
        const page = context.pages()[0]
        if (!page) return

        await step(`입력 뒤 '${EDITOR_TEXT.SAVE_FAILED}' 표시`, async () => {
            await appendToBody(page, marker)
            await page.getByText(EDITOR_TEXT.SAVE_FAILED).first().waitFor({ state: 'visible', timeout: AUTOSAVE_TIMEOUT_MS })
        })
        await sleep(BACKUP_SETTLE_MS)
        await step(`새로고침 뒤 '${EDITOR_TEXT.RESTORE}' 안내`, async () => {
            await page.reload({ waitUntil: 'load' })
            await clickButton(page, EDITOR_TEXT.RESTORE)
        })
        await step('본문에 백업 내용이 돌아옴', async () => {
            const body = await page.locator(EDITOR_SELECTOR.BODY).innerText({ timeout: SELECTOR_TIMEOUT_MS })
            if (!body.includes(marker)) throw new Error('복원된 본문에 입력이 없음')
        })
    } finally {
        await context.close()
    }
}

const scheduleChangeCancel = async (step: ScenarioStep, browser: Browser) => {
    const context = await createAdminContext(browser)
    const postId = MOCK_POST_ID.DRAFT

    try {
        await step(`/edit/${postId} 편집기 열림`, async () => {
            await openEditor(context, `/edit/${postId}`)
        })
        const page = context.pages()[0]
        if (!page) return

        await step(`'${EDITOR_TEXT.SCHEDULE_MODE}' 선택 → '${EDITOR_TEXT.SCHEDULE_PUBLISH}'`, async () => {
            await page
                .getByRole('radio', { name: EDITOR_TEXT.SCHEDULE_MODE, exact: true })
                .or(page.getByRole('tab', { name: EDITOR_TEXT.SCHEDULE_MODE, exact: true }))
                .first()
                .click({ timeout: SELECTOR_TIMEOUT_MS })
            await clickButton(page, EDITOR_TEXT.SCHEDULE_PUBLISH)
        })
        await step('API 상태 scheduled', async () => {
            await waitUntil('예약 상태가 되지 않음', async () => (await readEditorState(postId))?.post.status === 'scheduled', PUBLISH_TIMEOUT_MS)
        })
        const revisionBefore = (await readEditorState(postId))?.revision
        await step(`'${EDITOR_TEXT.SCHEDULE_CHANGE}'`, async () => {
            await clickButton(page, EDITOR_TEXT.SCHEDULE_CHANGE)
            await waitUntil('예약 변경 요청이 없음', async () => (await readEditorState(postId))?.revision !== revisionBefore, PUBLISH_TIMEOUT_MS)
        })
        await step(`'${EDITOR_TEXT.SCHEDULE_CANCEL}' → 확인 → draft`, async () => {
            await clickButton(page, EDITOR_TEXT.SCHEDULE_CANCEL)
            await confirmDialog(page, EDITOR_TEXT.SCHEDULE_CANCEL)
            await waitUntil('초안으로 돌아가지 않음', async () => (await readEditorState(postId))?.post.status === 'draft', PUBLISH_TIMEOUT_MS)
        })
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
        await runScenario('새 글 자동 저장', browser, autosaveNewPost)
        await runScenario('공개 글 작업본 → 변경 발행', browser, reviseAndPublish)
        await runScenario('충돌(두 편집기)', browser, resolveConflict)
        await runScenario('작업본 버리기', browser, discardWorkingCopy)
        await runScenario('로컬 백업 복원', browser, restoreLocalBackup)
        await runScenario('예약 설정 · 변경 · 취소', browser, scheduleChangeCancel)
    } finally {
        await browser.close()
        await controlMock(options.api, '/__mock/reset')
    }
    console.log('목 API 를 초기화했습니다. 변경 발행 시나리오가 바꾼 /article/41 은 앱 ISR 캐시에 최대 300초 남을 수 있습니다.')
}

await main()
await report.finish()
