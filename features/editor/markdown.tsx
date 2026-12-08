import { CodeBlock } from '@sharpening/shadcn/components/code-block'
import { Separator } from '@sharpening/shadcn/components/separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@sharpening/shadcn/components/table'
import { cn } from '@sharpening/shadcn/lib/cn'
import { Image } from '@ui/image'
import type { Element, Root } from 'hast'
import { defaultSchema, type Schema } from 'hast-util-sanitize'
import { toString } from 'hast-util-to-string'
import { Check } from 'lucide-react'
import { ComponentProps, ReactElement, ReactNode } from 'react'
import { Fragment, jsx, jsxs } from 'react/jsx-runtime'
import rehypeAutolinkHeadings from 'rehype-autolink-headings'
import rehypeExternalLinks from 'rehype-external-links'
import rehypeHighlight from 'rehype-highlight'
import rehypeReact from 'rehype-react'
import rehypeSanitize from 'rehype-sanitize'
import rehypeSlug from 'rehype-slug'
import remarkBreaks from 'remark-breaks'
import remarkGfm from 'remark-gfm'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import { unified } from 'unified'
import { visit } from 'unist-util-visit'

type TocItem = { depth: number; id: string; text: string }

const MARKDOWN_ROOT_CLASS = 'sp-prose flex flex-col gap-3.5 text-sm leading-relaxed text-foreground'

const HEADING_CLASS = {
    h1: 'mt-6 border-b border-border pb-2 text-xl font-semibold tracking-tight text-foreground first:mt-0',
    h2: 'mt-6 border-b border-border pb-1.5 text-lg font-semibold tracking-tight text-foreground first:mt-0',
    h3: 'mt-5 text-base font-semibold tracking-tight text-foreground first:mt-0',
    h4: 'mt-4 text-sm font-semibold text-foreground first:mt-0',
    h5: 'mt-3 text-xs font-semibold text-foreground first:mt-0',
    h6: 'mt-3 text-2xs font-semibold tracking-[0.04em] text-muted-foreground uppercase first:mt-0',
} as const

const ALIGN_CLASS = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
} as const

type CellAlign = keyof typeof ALIGN_CLASS

const LINK_CLASS = 'text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground'
const HEADING_LINK_CLASS = 'text-inherit no-underline'
const HEADING_LINK_TOKEN = 'heading-link'
const TASK_LIST_ITEM_TOKEN = 'task-list-item'
const LANGUAGE_TOKEN_PREFIX = 'language-'
const FALLBACK_LANGUAGE = 'text'
const LIST_CLASS = 'flex flex-col gap-1.5 ps-5 text-sm leading-relaxed [li>&]:mt-1.5'
const CHECKBOX_CLASS =
    'me-2 inline-flex size-4 shrink-0 items-center justify-center rounded-[var(--sp-radius-control)] border border-border align-middle'

const hasClassToken = (className: string | undefined, token: string) => className?.split(' ').includes(token) ?? false

const isCellAlign = (align: string | undefined): align is CellAlign => align === 'left' || align === 'center' || align === 'right'

export const toHTMLWithTOC = async (markdown: string) => {
    const toc: TocItem[] = []

    const schema: Schema = {
        ...defaultSchema,
        tagNames: [...(defaultSchema.tagNames ?? []), 'picture', 'source'],
        attributes: {
            ...defaultSchema.attributes,
            code: [...(defaultSchema.attributes?.code ?? []), ['className', /^language-/]],
            span: [...(defaultSchema.attributes?.span ?? []), ['className', /^hljs-?[\w-]*/]],
            a: [
                ...(defaultSchema.attributes?.a ?? []),
                'rel',
                ['rel', 'nofollow'],
                ['rel', 'noopener'],
                ['rel', 'noreferrer'],
                ['target', '_blank'],
                ['target', '_self'],
                ['target', '_parent'],
                ['target', '_top'],
                ['ariaHidden', 'true'],
                ['ariaHidden', 'false'],
                ['tabIndex', -1],
                ['tabIndex', 0],
                ['className', 'heading-link'],
            ],
            h1: ['id'],
            h2: ['id'],
            h3: ['id'],
            h4: ['id'],
            h5: ['id'],
            h6: ['id'],
            img: [...(defaultSchema.attributes?.img ?? []), 'loading', 'decoding', 'style', 'width', 'height', 'className'],
            picture: ['style'],
            source: ['media', 'srcSet', 'type'],
        },
    }

    const rehypeCollectToc = () => (tree: Root) => {
        visit(tree, 'element', (node: Element) => {
            const tag = node.tagName
            if (typeof tag === 'string' && /^h[1-6]$/.test(tag)) {
                const id = node.properties?.id as string | undefined
                if (!id) return
                const depth = Number(tag.slice(1))
                const text = toString(node).trim()
                toc.push({ depth, id, text })
            }
        })
    }

    const rehypeProcessImages = () => (tree: Root) => {
        visit(tree, 'element', (node: Element) => {
            if (node.tagName === 'img') {
                const src = node.properties?.src as string | undefined
                let alt = node.properties?.alt as string | undefined

                if (!src) return

                let customWidth: number | undefined
                let customHeight: number | undefined
                let customClass: string | undefined

                if (alt) {
                    const widthMatch = alt.match(/width:(\d+)/)
                    const heightMatch = alt.match(/height:(\d+)/)
                    const classMatch = alt.match(/class:'([^']+)'/)

                    if (widthMatch) {
                        customWidth = parseInt(widthMatch[1])
                    }
                    if (heightMatch) {
                        customHeight = parseInt(heightMatch[1])
                    }
                    if (classMatch) {
                        customClass = classMatch[1]
                    }

                    alt = alt.replace(/\{[^}]+\}/, '').trim()
                }

                node.properties = {
                    ...node.properties,
                    src,
                    alt: alt || '',
                    width: customWidth,
                    height: customHeight,
                    className: customClass ? [customClass] : undefined,
                }
            }
        })
    }

    const file = await unified()
        .use(remarkParse)
        .use(remarkGfm)
        .use(remarkBreaks)
        .use(remarkRehype, { allowDangerousHtml: false })
        .use(rehypeSlug)
        .use(rehypeExternalLinks, { target: '_blank', rel: ['nofollow', 'noopener', 'noreferrer'] })
        .use(rehypeProcessImages)
        .use(rehypeSanitize, schema)
        .use(rehypeAutolinkHeadings, {
            behavior: 'wrap',
            properties: { className: ['heading-link'], ariaHidden: 'false', tabIndex: 0 },
        })
        .use(rehypeCollectToc)
        .use(rehypeHighlight, { detect: true })
        .use(rehypeReact, {
            jsx,
            jsxs,
            Fragment,
            tableCellAlignToStyle: false,
            components: {
                h1: (props: ComponentProps<'h1'>) => <h1 {...props} className={HEADING_CLASS.h1} />,
                h2: (props: ComponentProps<'h2'>) => <h2 {...props} className={HEADING_CLASS.h2} />,
                h3: (props: ComponentProps<'h3'>) => <h3 {...props} className={HEADING_CLASS.h3} />,
                h4: (props: ComponentProps<'h4'>) => <h4 {...props} className={HEADING_CLASS.h4} />,
                h5: (props: ComponentProps<'h5'>) => <h5 {...props} className={HEADING_CLASS.h5} />,
                h6: (props: ComponentProps<'h6'>) => <h6 {...props} className={HEADING_CLASS.h6} />,
                p: (props: ComponentProps<'p'>) => <p {...props} className='leading-relaxed' />,
                a: ({ className, ...props }: ComponentProps<'a'>) => (
                    <a {...props} className={cn(className, hasClassToken(className, HEADING_LINK_TOKEN) ? HEADING_LINK_CLASS : LINK_CLASS)} />
                ),
                strong: (props: ComponentProps<'strong'>) => <strong {...props} className='font-semibold text-foreground' />,
                em: (props: ComponentProps<'em'>) => <em {...props} className='italic' />,
                del: (props: ComponentProps<'del'>) => <del {...props} className='text-muted-foreground line-through' />,
                blockquote: (props: ComponentProps<'blockquote'>) => (
                    <blockquote
                        {...props}
                        className='flex flex-col gap-1 border border-border border-s-4 border-s-border bg-muted/30 px-3.5 py-2.5 text-xs text-muted-foreground'
                    />
                ),
                ul: ({ className, ...props }: ComponentProps<'ul'>) => <ul {...props} className={cn(className, LIST_CLASS, 'list-disc')} />,
                ol: ({ className, ...props }: ComponentProps<'ol'>) => <ol {...props} className={cn(className, LIST_CLASS, 'list-decimal')} />,
                li: ({ className, ...props }: ComponentProps<'li'>) => (
                    <li {...props} className={hasClassToken(className, TASK_LIST_ITEM_TOKEN) ? cn(className, '-ms-5 list-none') : className} />
                ),
                input: (props: ComponentProps<'input'>) => {
                    if (props.type !== 'checkbox') return <input {...props} />
                    return (
                        <>
                            <span
                                aria-hidden='true'
                                className={cn(CHECKBOX_CLASS, props.checked ? 'border-primary bg-primary text-primary-foreground' : 'bg-card')}>
                                {props.checked && <Check className='size-3' />}
                            </span>
                            <span className='sr-only'>{props.checked ? '완료: ' : '미완료: '}</span>
                        </>
                    )
                },
                hr: () => <Separator className='my-2' />,
                table: ({ children }: ComponentProps<'table'>) => (
                    <div className='border border-border bg-card'>
                        <Table>{children}</Table>
                    </div>
                ),
                thead: TableHeader,
                tbody: TableBody,
                tr: TableRow,
                th: ({ align, ...props }: ComponentProps<'th'>) => (
                    <TableHead {...props} className={isCellAlign(align) ? ALIGN_CLASS[align] : undefined} />
                ),
                td: ({ align, ...props }: ComponentProps<'td'>) => (
                    <TableCell {...props} className={isCellAlign(align) ? ALIGN_CLASS[align] : undefined} />
                ),
                img: (props: ComponentProps<typeof Image>) => (
                    <span
                        className={cn('relative inline-block size-full border border-border bg-sidebar', props.className)}
                        style={{ width: '100%', height: props.height || '300px' }}>
                        <Image
                            src={props.src || ''}
                            alt={props.alt || ''}
                            fill
                            sizes='(max-width: 400px) 400px, (max-width: 640px) 640px, 1024px'
                            className='object-contain'
                            priority
                        />
                    </span>
                ),
                pre: ({ children }: { children: ReactElement<{ className?: string; children?: ReactNode }> }) => {
                    const language =
                        children.props.className
                            ?.split(' ')
                            .find((token) => token.startsWith(LANGUAGE_TOKEN_PREFIX))
                            ?.replace(LANGUAGE_TOKEN_PREFIX, '') ?? FALLBACK_LANGUAGE
                    return <CodeBlock language={language}>{children.props.children}</CodeBlock>
                },
            },
        })
        .process(markdown)

    return {
        content: (
            <div data-slot='markdown' className={MARKDOWN_ROOT_CLASS}>
                {file.result}
            </div>
        ),
        toc,
    }
}
