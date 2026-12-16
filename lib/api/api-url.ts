const DEFAULT_API_URL = 'https://hub.gumyo.net'

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_API_URL

export const createApiUrl = (path: string, query?: URLSearchParams) => {
    const search = query?.toString()
    if (!search) return `${API_URL}${path}`

    return `${API_URL}${path}?${search}`
}
