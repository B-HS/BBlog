export const MOCK_VIEWERS = ['guest', 'user', 'admin'] as const
export const MOCK_STATES = ['normal', 'empty', 'loading', 'error'] as const

export type MockViewer = (typeof MOCK_VIEWERS)[number]
export type MockState = (typeof MOCK_STATES)[number]
export type MockVariant = { viewer: MockViewer; state: MockState; block: MockState }

export const DEFAULT_MOCK_VARIANT = { viewer: 'guest', state: 'normal', block: 'normal' } as const satisfies MockVariant

export const MOCK_QUERY_KEY = { VIEWER: 'as', STATE: 'state', BLOCK: 'block' } as const

export const MOCK_VIEWER_COOKIE = 'mock-as'
export const MOCK_VIEWER_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 30

export const MOCK_REQUEST_HEADER = {
    VIEWER: 'x-mock-as',
    STATE: 'x-mock-state',
    BLOCK: 'x-mock-block',
    PATHNAME: 'x-mock-pathname',
    SEARCH: 'x-mock-search',
} as const

const narrowToAllowed = <T extends string>(allowed: readonly T[], value: string | null | undefined, fallback: T) =>
    allowed.find((item) => item === value) ?? fallback

export const toMockViewer = (value: string | null | undefined) => narrowToAllowed(MOCK_VIEWERS, value, DEFAULT_MOCK_VARIANT.viewer)

export const toMockState = (value: string | null | undefined) => narrowToAllowed(MOCK_STATES, value, DEFAULT_MOCK_VARIANT.state)
