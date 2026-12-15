import { MOCK_QUERY_KEY, type MockViewer } from '@lib/mock/variant.constant'

const PARSE_BASE = 'http://mock.local'

export const appendViewerQuery = (path: string, viewer: MockViewer) => {
    const url = new URL(path, PARSE_BASE)
    url.searchParams.set(MOCK_QUERY_KEY.VIEWER, viewer)

    return `${url.pathname}${url.search}${url.hash}`
}
