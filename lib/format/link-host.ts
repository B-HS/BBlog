const MAILTO_PROTOCOL = 'mailto:'
const ROOT_PATH = '/'

export const formatLinkHost = (href: string) => {
    const url = new URL(href)

    if (url.protocol === MAILTO_PROTOCOL) return url.pathname

    return url.pathname === ROOT_PATH ? url.host : `${url.host}${url.pathname}`
}
