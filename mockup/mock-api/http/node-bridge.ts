import type { IncomingMessage, ServerResponse } from 'node:http'
import { buffer } from 'node:stream/consumers'

const BODYLESS_METHODS = new Set(['GET', 'HEAD'])
const SET_COOKIE_HEADER = 'set-cookie'
const DEFAULT_METHOD = 'GET'
const ROOT_PATH = '/'

const toHeaders = (incoming: IncomingMessage) =>
    new Headers(
        Object.entries(incoming.headers).flatMap(([name, value]): [string, string][] => {
            if (value === undefined) return []

            return (Array.isArray(value) ? value : [value]).map((item) => [name, item])
        }),
    )

export const toWebRequest = async (incoming: IncomingMessage, origin: string) => {
    const method = incoming.method ?? DEFAULT_METHOD
    const body = BODYLESS_METHODS.has(method) ? undefined : new Uint8Array(await buffer(incoming))

    return new Request(new URL(incoming.url ?? ROOT_PATH, origin), { method, headers: toHeaders(incoming), body })
}

export const writeWebResponse = async (outgoing: ServerResponse, response: Response) => {
    const headers = Object.fromEntries([...response.headers.entries()].filter(([name]) => name !== SET_COOKIE_HEADER))
    const setCookies = response.headers.getSetCookie()

    outgoing.writeHead(response.status, setCookies.length > 0 ? { ...headers, [SET_COOKIE_HEADER]: setCookies } : headers)
    outgoing.end(new Uint8Array(await response.arrayBuffer()))
}
