import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { FC, ReactNode } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { Typography } from '@sharpening/shadcn/components/typography'
import { cn } from '@sharpening/shadcn/lib/cn'
import { CountText } from '@features/state/count-text'

type SectionBarProps = {
    title: string
    titleId?: string
    headingTag?: 'h2' | 'h3'
    eyebrow?: string
    count?: number
    countUnit?: string
    action?: { label: string; href: string }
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
            {count === undefined ? null : <CountText value={count} unit={countUnit} />}
        </div>
        {action || end ? (
            <div className='flex shrink-0 items-stretch'>
                {action ? (
                    <Button
                        asChild
                        variant='ghost'
                        size='bar-sm'
                        className='border-s border-border px-3.5 text-muted-foreground hover:text-foreground'>
                        <Link href={action.href}>
                            {action.label}
                            <ArrowRight aria-hidden='true' className='size-3' />
                        </Link>
                    </Button>
                ) : null}
                {end}
            </div>
        ) : null}
    </div>
)
