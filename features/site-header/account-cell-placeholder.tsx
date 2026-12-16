import type { FC } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'
import { SITE_TRACK } from '@lib/layout/site-track.constant'

export const AccountCellPlaceholder: FC = () => (
    <span aria-hidden='true' data-slot='site-header-account-placeholder' className={cn(SITE_TRACK.TEXT, 'h-full shrink-0 border-s border-border')} />
)
