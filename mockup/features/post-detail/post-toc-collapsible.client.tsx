'use client'

import { ChevronDown } from 'lucide-react'
import type { FC } from 'react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@sharpening/shadcn/components/collapsible'
import { Typography } from '@sharpening/shadcn/components/typography'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { TocItem } from '@entities/toc.type'
import { CountText } from '@features/state/count-text'

type PostTocCollapsibleProps = {
    items: readonly TocItem[]
    className?: string
}

const INDENT_CLASS_NAME = ['ps-3.5', 'ps-7', 'ps-10.5'] as const

export const PostTocCollapsible: FC<PostTocCollapsibleProps> = ({ items, className }) => {
    const baseDepth = Math.min(...items.map((item) => item.depth))

    return (
        <Collapsible data-slot='post-toc' className={cn('flex min-w-0 flex-col bg-card', className)}>
            <CollapsibleTrigger className='flex h-9 w-full min-w-0 items-center gap-2.5 px-3.5 text-start transition-colors outline-none hover:bg-muted/60 focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset'>
                <Typography asChild variant='eyebrow' className='shrink-0 font-mono'>
                    <span>CONTENTS</span>
                </Typography>
                <span className='text-xs leading-normal font-semibold text-foreground'>목차</span>
                <CountText value={items.length} />
                <ChevronDown aria-hidden='true' className='ms-auto size-3.5 shrink-0 text-muted-foreground' />
            </CollapsibleTrigger>
            <CollapsibleContent>
                <nav aria-label='목차'>
                    <ol className='flex flex-col border-t border-border'>
                        {items.map((item) => {
                            const level = Math.min(item.depth - baseDepth, INDENT_CLASS_NAME.length - 1)

                            return (
                                <li key={item.id} className='border-b border-border last:border-b-0'>
                                    <a
                                        href={`#${item.id}`}
                                        className={cn(
                                            'flex min-w-0 py-2 pe-3.5 text-xs leading-normal transition-colors outline-none hover:bg-muted/60 focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset',
                                            INDENT_CLASS_NAME[level],
                                            level === 0 && 'font-medium',
                                            level < INDENT_CLASS_NAME.length - 1 ? 'text-foreground' : 'text-muted-foreground',
                                        )}>
                                        <span className='min-w-0 truncate'>{item.text}</span>
                                    </a>
                                </li>
                            )
                        })}
                    </ol>
                </nav>
            </CollapsibleContent>
        </Collapsible>
    )
}
