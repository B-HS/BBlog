import type { ComponentProps, FC } from 'react'
import type { Element } from 'hast'
import { cn } from '@sharpening/shadcn/lib/cn'

type MarkdownHeadingProps = ComponentProps<'h2'> & {
    as: 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
    node?: Element
}

const HEADING_CLASS_BY_SOURCE_LEVEL: Record<number, string> = {
    1: 'mt-8 border-b border-border pb-2 text-xl leading-snug',
    2: 'mt-8 border-b border-border pb-1.5 text-lg leading-snug',
    3: 'mt-6 text-base leading-snug',
    4: 'mt-5 text-sm',
    5: 'mt-4 text-xs',
    6: 'mt-4 text-2xs tracking-[0.04em] text-muted-foreground uppercase',
}

export const MarkdownHeading: FC<MarkdownHeadingProps> = ({ as: HeadingTag, node, className, ...props }) => {
    const sourceLevel = node?.properties.dataLevel

    return (
        <HeadingTag
            {...props}
            className={cn(
                'group font-semibold tracking-tight text-foreground first:mt-0',
                typeof sourceLevel === 'number' && HEADING_CLASS_BY_SOURCE_LEVEL[sourceLevel],
                className,
            )}
        />
    )
}
