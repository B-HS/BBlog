'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { LogIn } from 'lucide-react'
import type { FC } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { cn } from '@sharpening/shadcn/lib/cn'
import { HEADER_CELL_STATE_CLASS } from '@features/site-header/header-cell-state-class.constant'
import { removeMockQuery } from '@features/site-header/remove-mock-query'
import { SITE_TRACK } from '@lib/layout/site-track.constant'

const LOGIN_PATH = '/login'
const HOME_PATH = '/'
const NEXT_QUERY_KEY = 'next'

export const LoginCell: FC = () => {
    const pathname = usePathname()
    const searchParams = useSearchParams()

    const query = removeMockQuery(searchParams)
    const currentPath = query.size > 0 ? `${pathname}?${query}` : pathname
    const isLoginPage = pathname === LOGIN_PATH
    const nextQuery = new URLSearchParams({ [NEXT_QUERY_KEY]: currentPath })
    const loginHref = pathname === HOME_PATH ? LOGIN_PATH : `${LOGIN_PATH}?${nextQuery}`

    return (
        <Button
            asChild
            variant='ghost'
            size='bar-sm'
            className={cn(
                SITE_TRACK.TEXT,
                'border-s border-border px-0',
                isLoginPage ? HEADER_CELL_STATE_CLASS.ACTIVE : HEADER_CELL_STATE_CLASS.IDLE,
            )}>
            <Link href={isLoginPage ? currentPath : loginHref} aria-label='로그인' aria-current={isLoginPage ? 'page' : undefined}>
                <LogIn aria-hidden='true' />
                <span className='hidden sm:inline'>로그인</span>
            </Link>
        </Button>
    )
}
