import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { FC, ReactNode } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { Typography } from '@sharpening/shadcn/components/typography'
import { cn } from '@sharpening/shadcn/lib/cn'
import { CountText } from '@features/state/count-text'
import { SITE_TRACK } from '@lib/layout/site-track.constant'

const DEFAULT_ACTION_LABEL = '전체'

type SectionBarProps = {
    title: string
    titleId?: string
    headingTag?: 'h2' | 'h3'
    eyebrow?: string
    count?: ReactNode
    countUnit?: string
    action?: { href: string; label?: string; ariaLabel?: string }
    end?: ReactNode
    className?: string
}

export const SectionBar: FC<SectionBarProps> = ({
    title,
    titleId,
    headingTag: Heading = 'h2',
    eyebrow,
    count,
    countUnit,
    action,
    end,
    className,
}) => (
    <div data-slot='section-bar' className={cn('flex h-9 shrink-0 items-stretch justify-between border-b border-border bg-card', className)}>
        <div className='flex min-w-0 flex-1 items-center gap-2.5 px-3.5'>
            {eyebrow ? (
                <Typography asChild variant='eyebrow' className='shrink-0 font-mono'>
                    <span>{eyebrow}</span>
                </Typography>
            ) : null}
            <Heading id={titleId} className='min-w-0 truncate text-xs leading-normal font-semibold text-foreground'>
                {title}
            </Heading>
            {typeof count === 'number' ? <CountText value={count} unit={countUnit} /> : count}
        </div>
        {action || end ? (
            <div className='flex shrink-0 items-stretch'>
                {end}
                {action ? (
                    <Button
                        asChild
                        variant='ghost'
                        size='bar-sm'
                        className={cn('border-s border-border px-1.5 text-muted-foreground hover:text-foreground', SITE_TRACK.LINK)}>
                        <Link href={action.href} aria-label={action.ariaLabel}>
                            <span className='min-w-0 truncate'>{action.label ?? DEFAULT_ACTION_LABEL}</span>
                            <ArrowRight aria-hidden='true' className='size-3' />
                        </Link>
                    </Button>
                ) : null}
            </div>
        ) : null}
    </div>
)
