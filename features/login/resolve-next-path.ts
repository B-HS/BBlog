const DEFAULT_NEXT_PATH = '/'
const LOGIN_PATH_PATTERN = /^\/login(?:[/?#]|$)/
const NEXT_PATH_BASE_ORIGIN = 'http://next-path.invalid'

const toSameOriginPath = (value: string) => {
    try {
        const url = new URL(value, NEXT_PATH_BASE_ORIGIN)
        if (url.origin !== NEXT_PATH_BASE_ORIGIN) return null

        return `${url.pathname}${url.search}${url.hash}`
    } catch {
        return null
    }
}

export const resolveNextPath = (value: string | string[] | undefined) => {
    if (typeof value !== 'string' || !value.startsWith('/')) return DEFAULT_NEXT_PATH

    const path = toSameOriginPath(value)
    if (!path || path.startsWith('//') || LOGIN_PATH_PATTERN.test(path)) return DEFAULT_NEXT_PATH

    return path
}
