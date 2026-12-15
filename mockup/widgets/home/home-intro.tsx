import type { FC } from 'react'
import { Typography } from '@sharpening/shadcn/components/typography'
import { cn } from '@sharpening/shadcn/lib/cn'
import { BLOG_DESCRIPTION, BLOG_NAME, BLOG_TAGLINE } from '@entities/owner.constant'
import { HOME_INTRO_CELL_CLASS } from '@widgets/home/home-layout.constant'

export const HomeIntro: FC = () => (
    <div data-slot='home-intro' className={cn('flex flex-col gap-3 p-4 sm:p-6', HOME_INTRO_CELL_CLASS)}>
        <Typography asChild variant='eyebrow' className='font-mono'>
            <p>BLOG</p>
        </Typography>
        <div className='flex flex-col gap-1.5'>
            <Typography variant='display'>{BLOG_NAME}</Typography>
            <p className='text-sm leading-relaxed text-foreground'>{BLOG_TAGLINE}</p>
        </div>
        <p className='text-xs leading-relaxed text-muted-foreground'>{BLOG_DESCRIPTION}</p>
    </div>
)
