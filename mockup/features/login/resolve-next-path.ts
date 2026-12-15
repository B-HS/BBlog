const DEFAULT_NEXT_PATH = '/'
const LOGIN_PATH_PATTERN = /^\/login(?:[/?#]|$)/

export const resolveNextPath = (value: string | string[] | undefined) => {
    if (typeof value !== 'string') return DEFAULT_NEXT_PATH
    if (!value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return DEFAULT_NEXT_PATH
    if (LOGIN_PATH_PATTERN.test(value)) return DEFAULT_NEXT_PATH

    return value
}
