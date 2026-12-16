import Link from 'next/link'
import type { ComponentProps, FC } from 'react'
import { CornerLeftUp, Hash } from 'lucide-react'
import type { Element } from 'hast'
import { cn } from '@sharpening/shadcn/lib/cn'
import { COARSE_POINTER_TOUCH_TARGET } from '@lib/layout/touch-target.constant'

type MarkdownLinkProps = ComponentProps<'a'> & { node?: Element }

const LINK_CLASS_NAME = 'text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground'
const ICON_LINK_CLASS_NAME = cn(
    'relative inline-flex align-middle text-muted-foreground transition-colors hover:text-foreground [&_svg]:block [&_svg]:shrink-0',
    COARSE_POINTER_TOUCH_TARGET,
)
const HEADING_LINK_CLASS_NAME = 'heading-link'
const INTERNAL_PATH_PATTERN = /^\/(?!\/)/

export const MarkdownLink: FC<MarkdownLinkProps> = ({ node, href = '', className, children, ...props }) => {
    const classNames = node?.properties.className

    if (Array.isArray(classNames) && classNames.includes(HEADING_LINK_CLASS_NAME)) {
        return (
            <a
                href={href}
                aria-label={props['aria-label']}
                className={cn(ICON_LINK_CLASS_NAME, 'ms-1.5 opacity-0 group-hover:opacity-100 focus-visible:opacity-100')}>
                <Hash className='size-3.5' aria-hidden='true' />
            </a>
        )
    }

    if (node && 'dataFootnoteBackref' in node.properties) {
        return (
            <a href={href} aria-label={props['aria-label']} className={cn(ICON_LINK_CLASS_NAME, 'ms-1')}>
                <CornerLeftUp className='size-3' aria-hidden='true' />
            </a>
        )
    }

    if (INTERNAL_PATH_PATTERN.test(href)) {
        return (
            <Link {...props} href={href} className={LINK_CLASS_NAME}>
                {children}
            </Link>
        )
    }

    return (
        <a {...props} href={href} className={cn(LINK_CLASS_NAME, node?.properties.dataFootnoteRef === true && 'font-mono tabular-nums', className)}>
            {children}
        </a>
    )
}
