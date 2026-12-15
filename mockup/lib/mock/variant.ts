import { headers } from 'next/headers'
import { MOCK_REQUEST_HEADER, toMockState, toMockViewer } from '@lib/mock/variant.constant'

export const getMockVariant = async () => {
    const requestHeaders = await headers()

    return {
        viewer: toMockViewer(requestHeaders.get(MOCK_REQUEST_HEADER.VIEWER)),
        state: toMockState(requestHeaders.get(MOCK_REQUEST_HEADER.STATE)),
        block: toMockState(requestHeaders.get(MOCK_REQUEST_HEADER.BLOCK)),
    }
}
