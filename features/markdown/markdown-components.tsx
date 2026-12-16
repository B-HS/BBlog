import type { Options as RehypeReactOptions } from 'rehype-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@sharpening/shadcn/components/table'
import { cn } from '@sharpening/shadcn/lib/cn'
import { MarkdownCodeBlock } from '@features/markdown/markdown-code-block'
import { MarkdownHeading } from '@features/markdown/markdown-heading'
import { MarkdownImageElement } from '@features/markdown/markdown-image-element'
import { MarkdownLink } from '@features/markdown/markdown-link'
import { MarkdownListItem } from '@features/markdown/markdown-list-item'
import { MarkdownTaskCheckbox } from '@features/markdown/markdown-task-checkbox'

const TABLE_WRAPPER_CLASS_NAME = 'table-wrapper'
const LIST_CLASS_NAME = 'flex flex-col gap-1.5 ps-5'
const TABLE_ALIGN_CLASS_NAME: Partial<Record<string, string>> = {
    left: 'text-start',
    center: 'text-center',
    right: 'text-end',
}

export const MARKDOWN_COMPONENTS = {
    h2: (props) => <MarkdownHeading {...props} as='h2' />,
    h3: (props) => <MarkdownHeading {...props} as='h3' />,
    h4: (props) => <MarkdownHeading {...props} as='h4' />,
    h5: (props) => <MarkdownHeading {...props} as='h5' />,
    h6: (props) => <MarkdownHeading {...props} as='h6' />,
    a: MarkdownLink,
    pre: MarkdownCodeBlock,
    img: MarkdownImageElement,
    li: MarkdownListItem,
    input: MarkdownTaskCheckbox,
    ul: ({ node, ...props }) => <ul {...props} className={cn(LIST_CLASS_NAME, 'list-disc')} />,
    ol: ({ node, ...props }) => <ol {...props} className={cn(LIST_CLASS_NAME, 'list-decimal')} />,
    strong: ({ node, ...props }) => <strong {...props} className='font-semibold text-foreground' />,
    del: ({ node, ...props }) => <del {...props} className='text-muted-foreground line-through' />,
    hr: ({ node, ...props }) => <hr {...props} className='my-8 h-px border-0 bg-border' />,
    blockquote: ({ node, ...props }) => (
        <blockquote
            {...props}
            className='flex flex-col gap-2 border border-s-4 border-border border-s-border bg-muted/30 px-3.5 py-2.5 text-xs text-muted-foreground'
        />
    ),
    div: ({ node, className, ...props }) => (
        <div {...props} className={className === TABLE_WRAPPER_CLASS_NAME ? 'min-w-0 border border-border bg-card' : className} />
    ),
    table: ({ node, ...props }) => <Table {...props} />,
    thead: ({ node, ...props }) => <TableHeader {...props} />,
    tbody: ({ node, ...props }) => <TableBody {...props} />,
    tr: ({ node, ...props }) => <TableRow {...props} />,
    th: ({ node, align, ...props }) => <TableHead {...props} className={TABLE_ALIGN_CLASS_NAME[align ?? 'left']} />,
    td: ({ node, align, ...props }) => (
        <TableCell {...props} className={cn('whitespace-normal [&_code]:whitespace-nowrap', TABLE_ALIGN_CLASS_NAME[align ?? 'left'])} />
    ),
    section: ({ node, ...props }) => (
        <section
            {...props}
            className='mt-10 flex flex-col gap-2 border-t border-border pt-4 text-xs text-muted-foreground [&>p]:font-semibold [&>p]:text-foreground'
        />
    ),
} satisfies NonNullable<RehypeReactOptions['components']>
