import { REMOTE_IMAGE_HOSTS } from '@lib/image/remote-image-hosts'

const REMOTE_IMAGE_PROTOCOL = 'https:'
const REMOTE_IMAGE_HOST_SET: ReadonlySet<string> = new Set(REMOTE_IMAGE_HOSTS)

const parseUrl = (value: string | undefined) => {
    if (!value) return null

    try {
        return new URL(value)
    } catch {
        return null
    }
}

const DEV_IMAGE_ORIGIN = process.env.VERCEL === '1' ? null : parseUrl(process.env.IMAGE_DEV_ORIGIN)

const isDevImageUrl = (url: URL) =>
    DEV_IMAGE_ORIGIN !== null &&
    url.protocol === DEV_IMAGE_ORIGIN.protocol &&
    url.hostname === DEV_IMAGE_ORIGIN.hostname &&
    url.port === DEV_IMAGE_ORIGIN.port

/**
 * Tells whether `next/image` may optimize the source, mirroring `images.remotePatterns` in next.config.ts.
 * Only absolute URLs without a query on an allowed host pass. Everything else must be drawn as a plain `<img>`.
 * The local verification origin (`IMAGE_DEV_ORIGIN`) is readable on the server only and ignored on Vercel.
 * @param src - image URL as written in the content
 */
export const isOptimizableImageSrc = (src: string) => {
    const url = parseUrl(src)
    if (!url || url.search) return false

    if (url.protocol === REMOTE_IMAGE_PROTOCOL && REMOTE_IMAGE_HOST_SET.has(url.hostname)) return true

    return isDevImageUrl(url)
}
