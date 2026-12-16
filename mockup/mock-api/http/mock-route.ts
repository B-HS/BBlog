import type { MockViewer } from '@lib/mock/variant.constant'
import type { ContractTarget } from '../contract/contract-target'
import type { MockJsonResult } from './mock-result'

export type MockHttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export type MockRouteContext = {
    request: Request
    url: URL
    params: Readonly<Record<string, string>>
    viewer: MockViewer
}

type MockContract = readonly ContractTarget[] | ((url: URL) => readonly ContractTarget[])

export type MockJsonRoute = {
    kind: 'json'
    method: MockHttpMethod
    pattern: string
    contract: MockContract
    handle: (context: MockRouteContext) => MockJsonResult | Promise<MockJsonResult>
}

export type MockRawRoute = {
    kind: 'raw'
    method: MockHttpMethod
    pattern: string
    handle: (context: MockRouteContext) => Response | Promise<Response>
}

export type MockRoute = MockJsonRoute | MockRawRoute

const PATH_SEPARATOR = '/'
const PARAM_PREFIX = ':'
const REST_SEGMENT = '*'

export const jsonRoute = (method: MockHttpMethod, pattern: string, contract: MockContract, handle: MockJsonRoute['handle']): MockJsonRoute => ({
    kind: 'json',
    method,
    pattern,
    contract,
    handle,
})

export const rawRoute = (method: MockHttpMethod, pattern: string, handle: MockRawRoute['handle']): MockRawRoute => ({
    kind: 'raw',
    method,
    pattern,
    handle,
})

export const resolveContract = (route: MockJsonRoute, url: URL) => (typeof route.contract === 'function' ? route.contract(url) : route.contract)

export const matchRoutePattern = (pattern: string, pathname: string) => {
    const patternSegments = pattern.split(PATH_SEPARATOR)
    const pathSegments = pathname.split(PATH_SEPARATOR)
    const isRest = patternSegments.at(-1) === REST_SEGMENT
    const fixedSegments = isRest ? patternSegments.slice(0, -1) : patternSegments

    if (isRest ? pathSegments.length <= fixedSegments.length : pathSegments.length !== fixedSegments.length) return null

    const isMatch = fixedSegments.every((segment, index) => segment.startsWith(PARAM_PREFIX) || segment === pathSegments[index])
    if (!isMatch) return null

    const params = fixedSegments.flatMap((segment, index) =>
        segment.startsWith(PARAM_PREFIX) ? [[segment.slice(PARAM_PREFIX.length), decodeURIComponent(pathSegments[index] ?? '')] as const] : [],
    )
    const rest = isRest ? [[REST_SEGMENT, pathSegments.slice(fixedSegments.length).join(PATH_SEPARATOR)] as const] : []

    return Object.fromEntries([...params, ...rest])
}
