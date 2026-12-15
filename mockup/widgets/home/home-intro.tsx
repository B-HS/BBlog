import type { FC } from 'react'
import { Typography } from '@sharpening/shadcn/components/typography'
import { BLOG_DESCRIPTION, BLOG_NAME, BLOG_TAGLINE } from '@entities/owner.constant'

export const HomeIntro: FC = () => (
    <div data-slot='home-intro' className='flex flex-col gap-3 bg-card p-4 only:col-span-full sm:p-6'>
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
