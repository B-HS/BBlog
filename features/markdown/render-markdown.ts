import { Fragment, jsx, jsxs } from 'react/jsx-runtime'
import type { Element } from 'hast'
import { toString } from 'hast-util-to-string'
import rehypeAutolinkHeadings from 'rehype-autolink-headings'
import rehypeExternalLinks from 'rehype-external-links'
import rehypeReact from 'rehype-react'
import rehypeSanitize from 'rehype-sanitize'
import rehypeSlug from 'rehype-slug'
import remarkBreaks from 'remark-breaks'
import remarkGfm from 'remark-gfm'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import { unified } from 'unified'
import type { PostImageMeta } from '@entities/post.schema'
import type { TocItem } from '@entities/toc.type'
import { MARKDOWN_COMPONENTS } from '@features/markdown/markdown-components'
import { MARKDOWN_SANITIZE_SCHEMA } from '@features/markdown/markdown-sanitize-schema.constant'
import { rehypeCollectToc } from '@features/markdown/rehype-collect-toc'
import { rehypeDemoteHeadings } from '@features/markdown/rehype-demote-headings'
import { rehypeProcessImages } from '@features/markdown/rehype-process-images'
import { rehypeResolveHashLinks } from '@features/markdown/rehype-resolve-hash-links'
import { rehypeUnwrapImages } from '@features/markdown/rehype-unwrap-images'
import { rehypeWrapTables } from '@features/markdown/rehype-wrap-tables'

type RenderMarkdownOptions = { imageMeta?: readonly PostImageMeta[] }

const FOOTNOTE_LABEL = '각주'
const EXTERNAL_LINK_REL = ['nofollow', 'noopener', 'noreferrer']

/**
 * Renders blog markdown through the bblog unified pipeline and returns React nodes with the heading outline.
 * Runs synchronously, so Server Components and Client Components can both call it during render.
 * Body images get `width` / `height` from `imageMeta` (the API's `post.images`) unless the alt size syntax sets them,
 * and images on an allowed host are drawn with `srcSet` and `sizes` from `next/image` `getImageProps`.
 * @param markdown - raw post body
 * @param options - `imageMeta`: intrinsic sizes of body images keyed by URL
 */
export const renderMarkdown = (markdown: string, { imageMeta }: RenderMarkdownOptions = {}) => {
    let toc: TocItem[] = []

    const file = unified()
        .use(remarkParse)
        .use(remarkGfm)
        .use(remarkBreaks)
        .use(remarkRehype, {
            allowDangerousHtml: false,
            clobberPrefix: '',
            footnoteLabel: FOOTNOTE_LABEL,
            footnoteLabelTagName: 'p',
            footnoteLabelProperties: {},
            footnoteBackLabel: (referenceIndex: number) => `본문의 ${referenceIndex + 1}번 각주 위치로 돌아가기`,
        })
        .use(rehypeSlug)
        .use(rehypeExternalLinks, { target: '_blank', rel: EXTERNAL_LINK_REL })
        .use(rehypeProcessImages, { imageMeta })
        .use(rehypeSanitize, MARKDOWN_SANITIZE_SCHEMA)
        .use(rehypeResolveHashLinks)
        .use(rehypeDemoteHeadings)
        .use(rehypeAutolinkHeadings, {
            behavior: 'append',
            content: [],
            properties: (heading: Readonly<Element>) => ({ className: ['heading-link'], ariaLabel: `${toString(heading).trim()} 섹션 링크` }),
        })
        .use(rehypeCollectToc, {
            onCollect: (items: TocItem[]) => {
                toc = items
            },
        })
        .use(rehypeWrapTables)
        .use(rehypeUnwrapImages)
        .use(rehypeReact, { Fragment, jsx, jsxs, components: MARKDOWN_COMPONENTS, passNode: true, tableCellAlignToStyle: false })
        .processSync(markdown)

    return { content: file.result, toc }
}
