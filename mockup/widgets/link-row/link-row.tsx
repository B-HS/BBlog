import Link from 'next/link'
import type { FC, ReactNode } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'

type LinkRowProps = {
    href: string
    title: ReactNode
    description?: ReactNode
    leading?: ReactNode
    trailing?: ReactNode
    isTitleMultiline?: boolean
    isDescriptionMultiline?: boolean
    isExternal?: boolean
    isCurrent?: boolean
    className?: string
}

const MAILTO_PREFIX = 'mailto:'

const ROW_LINK_CLASS =
    'flex min-w-0 items-center justify-between gap-3 bg-card px-3.5 py-2 transition-colors outline-none hover:bg-muted/45 focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring aria-[current=page]:bg-muted/45'

export const LinkRow: FC<LinkRowProps> = ({
    href,
    title,
    description,
    leading,
    trailing,
    isTitleMultiline = false,
    isDescriptionMultiline = false,
    isExternal = false,
    isCurrent = false,
    className,
}) => {
    const content = (
        <>
            <span className='flex min-w-0 items-center gap-2.5'>
                {leading ? <span className='flex shrink-0 items-center'>{leading}</span> : null}
                <span className='flex min-w-0 flex-col gap-0.5'>
                    <span
                        className={cn(
                            'text-xs leading-normal font-medium text-foreground',
                            isTitleMultiline ? 'line-clamp-2 text-pretty' : 'truncate',
                        )}>
                        {title}
                    </span>
                    {description ? (
                        <span className={cn('text-2xs leading-normal text-muted-foreground', isDescriptionMultiline ? 'line-clamp-2' : 'truncate')}>
                            {description}
                        </span>
                    ) : null}
                </span>
            </span>
            {trailing ? <span className='flex shrink-0 items-center gap-1.5 text-2xs text-muted-foreground'>{trailing}</span> : null}
        </>
    )

    return (
        <li data-slot='link-row' className={cn('border-b border-border last:border-b-0', className)}>
            {isExternal || href.startsWith(MAILTO_PREFIX) ? (
                <a
                    href={href}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    className={ROW_LINK_CLASS}>
                    {content}
                </a>
            ) : (
                <Link href={href} aria-current={isCurrent ? 'page' : undefined} className={ROW_LINK_CLASS}>
                    {content}
                </Link>
            )}
        </li>
    )
}
