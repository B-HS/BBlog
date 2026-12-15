import type { ElementContent, Root } from 'hast'
import { SKIP, visit } from 'unist-util-visit'

const isImage = (node: ElementContent) => node.type === 'element' && node.tagName === 'img'

const isImageSpacer = (node: ElementContent) => (node.type === 'element' && node.tagName === 'br') || (node.type === 'text' && !node.value.trim())

export const rehypeUnwrapImages = () => (tree: Root) => {
    visit(tree, 'element', (node, index, parent) => {
        if (node.tagName !== 'p' || !parent || index === undefined) return
        if (!node.children.some(isImage) || !node.children.every((child) => isImage(child) || isImageSpacer(child))) return

        const images = node.children.flatMap((child) =>
            child.type === 'element' && child.tagName === 'img' ? [{ ...child, properties: { ...child.properties, dataBlock: true } }] : [],
        )
        parent.children.splice(index, 1, ...images)

        return [SKIP, index + images.length]
    })
}
