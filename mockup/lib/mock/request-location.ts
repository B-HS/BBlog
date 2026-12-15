import { headers } from 'next/headers'
import { MOCK_REQUEST_HEADER } from '@lib/mock/variant.constant'

export const getRequestLocation = async () => {
    const requestHeaders = await headers()
    const pathname = requestHeaders.get(MOCK_REQUEST_HEADER.PATHNAME) ?? '/'
    const search = requestHeaders.get(MOCK_REQUEST_HEADER.SEARCH) ?? ''

    return { pathname, search, href: `${pathname}${search}` }
}
