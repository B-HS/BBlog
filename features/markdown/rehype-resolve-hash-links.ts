import type { Root } from 'hast'
import { visit } from 'unist-util-visit'
import { MARKDOWN_SANITIZE_SCHEMA } from '@features/markdown/markdown-sanitize-schema.constant'

const HASH_PREFIX = '#'

const decodeFragment = (fragment: string) => {
    try {
        return decodeURIComponent(fragment)
    } catch {
        return fragment
    }
}

export const rehypeResolveHashLinks = () => (tree: Root) => {
    const clobberPrefix = MARKDOWN_SANITIZE_SCHEMA.clobberPrefix ?? ''
    const ids = new Set<string>()

    visit(tree, 'element', (node) => {
        if (typeof node.properties.id === 'string') ids.add(node.properties.id)
    })

    visit(tree, 'element', (node) => {
        const href = node.properties.href
        if (node.tagName !== 'a' || typeof href !== 'string' || !href.startsWith(HASH_PREFIX)) return

        const fragment = decodeFragment(href.slice(HASH_PREFIX.length))
        if (ids.has(fragment) || !ids.has(`${clobberPrefix}${fragment}`)) return

        node.properties = { ...node.properties, href: `${HASH_PREFIX}${clobberPrefix}${fragment}` }
    })
}
