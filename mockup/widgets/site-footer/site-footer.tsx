import type { FC } from 'react'
import { Typography } from '@sharpening/shadcn/components/typography'

export const SiteFooter: FC = () => (
    <footer data-slot='site-footer' className='border-t border-border bg-sidebar px-3.5 py-3'>
        <Typography variant='muted'>Hyunseok Blog</Typography>
    </footer>
)
