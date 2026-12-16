const HEAD_PATTERN = /<head[^>]*>([\s\S]*?)<\/head>/i
const META_TAG_PATTERN = /<meta\s+([^>]*?)\/?>/gi
const LINK_TAG_PATTERN = /<link\s+([^>]*?)\/?>/gi
const ATTRIBUTE_PATTERN = /([a-zA-Z:-]+)="([^"]*)"/g
const TITLE_PATTERN = /<title[^>]*>([\s\S]*?)<\/title>/i
const JSON_LD_PATTERN = /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi
const HTML_ENTITY_PATTERN = /&(amp|lt|gt|quot|#x27|#39);/g
const HTML_ENTITY: Record<string, string> = { 'amp': '&', 'lt': '<', 'gt': '>', 'quot': '"', '#x27': "'", '#39': "'" }

export type JsonLdNode = Record<string, unknown>

const decodeHtml = (value: string) => value.replace(HTML_ENTITY_PATTERN, (_match, entity: string) => HTML_ENTITY[entity] ?? '')

const readAttributes = (source: string) =>
    Object.fromEntries(Array.from(source.matchAll(ATTRIBUTE_PATTERN), ([, name, value]) => [name, decodeHtml(value ?? '')]))

export const readHead = (html: string) => HEAD_PATTERN.exec(html)?.[1] ?? ''

export const readTitle = (head: string) => {
    const match = TITLE_PATTERN.exec(head)?.[1]
    return match === undefined ? null : decodeHtml(match)
}

export const readMetaTags = (head: string) => Array.from(head.matchAll(META_TAG_PATTERN), ([, attributes]) => readAttributes(attributes ?? ''))

export const readLinkTags = (head: string) => Array.from(head.matchAll(LINK_TAG_PATTERN), ([, attributes]) => readAttributes(attributes ?? ''))

export const findMetaContent = (metaTags: readonly Record<string, string>[], key: string) =>
    metaTags.find((tag) => tag.name === key || tag.property === key)?.content ?? null

export const findLinkHref = (linkTags: readonly Record<string, string>[], rel: string, type?: string) =>
    linkTags.find((tag) => tag.rel === rel && (type === undefined || tag.type === type))?.href ?? null

const isJsonLdNode = (value: unknown): value is JsonLdNode => typeof value === 'object' && value !== null && !Array.isArray(value)

const flattenJsonLd = (value: unknown): JsonLdNode[] => {
    if (Array.isArray(value)) return value.flatMap(flattenJsonLd)
    if (!isJsonLdNode(value)) return []

    const graph = value['@graph']
    return Array.isArray(graph) ? graph.flatMap(flattenJsonLd) : [value]
}

export const readJsonLd = (html: string) =>
    Array.from(html.matchAll(JSON_LD_PATTERN), ([, source]) => {
        try {
            return { nodes: flattenJsonLd(JSON.parse(source ?? '')), error: null }
        } catch (error) {
            return { nodes: [], error: error instanceof Error ? error.message : String(error) }
        }
    })

export const hasJsonLdType = (node: JsonLdNode, type: string) => {
    const value = node['@type']
    return value === type || (Array.isArray(value) && value.includes(type))
}

const PNG_DIMENSION_BYTES = 4
const PNG_WIDTH_OFFSET = 16
const PNG_HEIGHT_OFFSET = 20

export const readPngSize = (bytes: Uint8Array) => {
    if (bytes.length < PNG_HEIGHT_OFFSET + PNG_DIMENSION_BYTES) return null

    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
    return { width: view.getUint32(PNG_WIDTH_OFFSET), height: view.getUint32(PNG_HEIGHT_OFFSET) }
}
