import type { Root } from 'hast'
import { visit } from 'unist-util-visit'

const IMAGE_CLASS_ALLOWLIST = new Set(['w-fit', 'mx-auto', 'border-0'])
const ALT_WIDTH_PATTERN = /width:(\d+)/
const ALT_HEIGHT_PATTERN = /height:(\d+)/
const ALT_CLASS_PATTERN = /class:'([^']+)'/
const ALT_OPTION_BLOCK_PATTERN = /\{[^}]+\}/
const PIXEL_RADIX = 10

const toPixel = (match: RegExpMatchArray | null) => {
    const value = match?.[1]

    return value ? Number.parseInt(value, PIXEL_RADIX) : undefined
}

const toAllowedClassNames = (match: RegExpMatchArray | null) => {
    const tokens = (match?.[1] ?? '').split(/\s+/).filter((token) => IMAGE_CLASS_ALLOWLIST.has(token))

    return tokens.length > 0 ? tokens : undefined
}

export const rehypeProcessImages = () => (tree: Root) => {
    let isFirstImage = true

    visit(tree, 'element', (node) => {
        if (node.tagName !== 'img') return

        const src = node.properties.src
        if (typeof src !== 'string' || !src) return

        const rawAlt = typeof node.properties.alt === 'string' ? node.properties.alt : ''

        node.properties = {
            ...node.properties,
            src,
            alt: rawAlt.replace(ALT_OPTION_BLOCK_PATTERN, '').trim(),
            width: toPixel(rawAlt.match(ALT_WIDTH_PATTERN)),
            height: toPixel(rawAlt.match(ALT_HEIGHT_PATTERN)),
            className: toAllowedClassNames(rawAlt.match(ALT_CLASS_PATTERN)),
            loading: isFirstImage ? 'eager' : 'lazy',
        }
        isFirstImage = false
    })
}
