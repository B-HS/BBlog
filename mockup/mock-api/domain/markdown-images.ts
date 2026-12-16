const CODE_FENCE_PATTERN = /```[\s\S]*?```/g
const IMAGE_SOURCE_PATTERN =
    /!\[[^\]]*\]\(\s*<?([^\s<>)]+)>?(?:\s+(?:"[^"]*"|'[^']*'|\([^)]*\)))?\s*\)|<img\b[^>]*?\ssrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi
const PATH_SEPARATOR = '/'

export const extractMarkdownImageUrls = (markdown: string) => {
    const source = markdown.replace(CODE_FENCE_PATTERN, ' ')
    const urls = Array.from(source.matchAll(IMAGE_SOURCE_PATTERN), ([, markdownUrl, doubleQuotedUrl, singleQuotedUrl, unquotedUrl]) =>
        (markdownUrl ?? doubleQuotedUrl ?? singleQuotedUrl ?? unquotedUrl ?? '').trim(),
    )

    return [...new Set(urls.filter((url) => url.length > 0))]
}

export const toR2Key = (url: string, publicBaseUrl: string) => {
    if (!URL.canParse(url) || !URL.canParse(publicBaseUrl)) return null

    const target = new URL(url)
    const base = new URL(publicBaseUrl)
    if (target.host !== base.host) return null

    const basePath = base.pathname.endsWith(PATH_SEPARATOR) ? base.pathname : `${base.pathname}${PATH_SEPARATOR}`
    if (!target.pathname.startsWith(basePath)) return null

    const key = target.pathname.slice(basePath.length)

    return key.length > 0 ? key : null
}
