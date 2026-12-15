import type { Root } from 'hast'
import { visit } from 'unist-util-visit'

export const rehypeWrapTables = () => (tree: Root) => {
    visit(tree, 'element', (node, index, parent) => {
        if (node.tagName !== 'table' || !parent || index === undefined) return

        parent.children[index] = {
            type: 'element',
            tagName: 'div',
            properties: { className: ['table-wrapper'] },
            children: [node],
        }
    })
}
