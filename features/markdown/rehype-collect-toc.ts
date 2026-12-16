import type { Element, Root, RootContent } from 'hast'
import { toString } from 'hast-util-to-string'
import type { TocItem } from '@entities/toc.type'

type RehypeCollectTocOptions = { onCollect: (toc: TocItem[]) => void }

const HEADING_TAG_PATTERN = /^h([1-6])$/

const collectHeadings = (node: Root | RootContent): Element[] => {
    if (node.type === 'element' && HEADING_TAG_PATTERN.test(node.tagName)) return [node]
    if (node.type !== 'element' && node.type !== 'root') return []

    return node.children.flatMap(collectHeadings)
}

export const rehypeCollectToc =
    ({ onCollect }: RehypeCollectTocOptions) =>
    (tree: Root) => {
        onCollect(
            collectHeadings(tree).flatMap((heading) => {
                const id = heading.properties.id
                if (typeof id !== 'string' || !id) return []

                return [{ id, text: toString(heading).trim(), depth: Number(HEADING_TAG_PATTERN.exec(heading.tagName)?.[1]) }]
            }),
        )
    }
