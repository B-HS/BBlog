'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { PenLine } from 'lucide-react'
import type { FC } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { cn } from '@sharpening/shadcn/lib/cn'
import { HEADER_CELL_STATE_CLASS } from '@features/site-header/header-cell-state-class.constant'
import { useViewer } from '@features/state/use-viewer.client'
import { SITE_TRACK } from '@lib/layout/site-track.constant'

const WRITE_PATH = '/write'
const EDIT_PATH_PREFIX = '/edit/'

export const WriteCell: FC = () => {
    const pathname = usePathname()

    const isEditorPage = pathname === WRITE_PATH || pathname.startsWith(EDIT_PATH_PREFIX)

    const { status } = useViewer()

    if (status !== 'admin') return null

    return (
        <Button
            asChild
            variant='ghost'
            size='bar-sm'
            className={cn(
                SITE_TRACK.TEXT,
                'border-s border-border px-0',
                isEditorPage ? HEADER_CELL_STATE_CLASS.ACTIVE : HEADER_CELL_STATE_CLASS.IDLE,
            )}>
            <Link href={WRITE_PATH} aria-label='글쓰기' aria-current={isEditorPage ? 'page' : undefined}>
                <PenLine aria-hidden='true' />
                <span className='hidden sm:inline'>글쓰기</span>
            </Link>
        </Button>
    )
}
