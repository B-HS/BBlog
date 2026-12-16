import { createServer } from 'node:http'
import { loadRootSchemas } from './contract/root-contract'
import { createMockApiHandler } from './create-mock-api-handler'
import { MOCK_API_ORIGIN, MOCK_API_PORT, MOCK_FIXTURE_PATH_PREFIX } from './mock-api.constant'
import { toWebRequest, writeWebResponse } from './http/node-bridge'
import { readViewerCookie } from './auth/mock-session'
import { describeMockClock } from './state/mock-clock'

const HTTP_ERROR_MIN = 400
const HTTP_INTERNAL_SERVER_ERROR = 500

const registry = await loadRootSchemas()
const handleRequest = createMockApiHandler(registry)

const server = createServer(async (incoming, outgoing) => {
    const startedAt = performance.now()

    try {
        const request = await toWebRequest(incoming, MOCK_API_ORIGIN)
        const response = await handleRequest(request)
        await writeWebResponse(outgoing, response)

        const pathname = new URL(request.url).pathname
        if (!pathname.startsWith(MOCK_FIXTURE_PATH_PREFIX) || response.status >= HTTP_ERROR_MIN) {
            console.log(
                `[mock-api] ${request.method} ${incoming.url} ${response.status} ${Math.round(performance.now() - startedAt)}ms viewer=${readViewerCookie(request)}`,
            )
        }
    } catch (error) {
        console.error('[mock-api] 요청을 처리하지 못했습니다', error)
        outgoing.writeHead(HTTP_INTERNAL_SERVER_ERROR, { 'Content-Type': 'text/plain; charset=utf-8' })
        outgoing.end('mock api failure')
    }
})

server.listen(MOCK_API_PORT, () => {
    console.log(`[mock-api] ${MOCK_API_ORIGIN} 에서 대기 중 (계약 스키마 ${registry.size}개, 시계 ${describeMockClock().now})`)
})
