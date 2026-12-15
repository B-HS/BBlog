const REMOTE_IMAGE_HOSTS: readonly string[] = []
const REMOTE_IMAGE_PROTOCOL = 'https:'
const ROOT_PATH_PREFIX = '/'
const PROTOCOL_RELATIVE_PREFIX = '//'
const QUERY_PREFIX = '?'

const parseUrl = (value: string) => {
    try {
        return new URL(value)
    } catch {
        return null
    }
}

export const isRenderableImageSrc = (src: string) => {
    if (src.startsWith(PROTOCOL_RELATIVE_PREFIX)) return false

    if (src.startsWith(ROOT_PATH_PREFIX)) return !src.includes(QUERY_PREFIX)

    const url = parseUrl(src)
    if (!url || url.protocol !== REMOTE_IMAGE_PROTOCOL) return false

    return REMOTE_IMAGE_HOSTS.includes(url.hostname)
}
