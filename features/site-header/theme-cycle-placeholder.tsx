import { Loader2 } from 'lucide-react'
import type { FC } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { cn } from '@sharpening/shadcn/lib/cn'
import { HEADER_CELL_STATE_CLASS } from '@features/site-header/header-cell-state-class.constant'
import { SITE_TRACK } from '@lib/layout/site-track.constant'

export const ThemeCyclePlaceholder: FC = () => (
    <Button
        type='button'
        variant='ghost'
        size='bar-icon'
        disabled
        aria-label='테마 불러오는 중'
        data-theme-mode='loading'
        className={cn(SITE_TRACK.ICON, 'border-s border-border disabled:opacity-100', HEADER_CELL_STATE_CLASS.IDLE)}>
        <Loader2 aria-hidden='true' className='size-3.5 animate-spin opacity-40' />
    </Button>
)
