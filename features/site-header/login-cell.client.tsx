'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LogIn } from 'lucide-react'
import type { FC, MouseEvent } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { cn } from '@sharpening/shadcn/lib/cn'
import { HEADER_CELL_STATE_CLASS } from '@features/site-header/header-cell-state-class.constant'
import { SITE_TRACK } from '@lib/layout/site-track.constant'

const LOGIN_PATH = '/login'
const HOME_PATH = '/'
const NEXT_QUERY_KEY = 'next'
const PRIMARY_BUTTON = 0

const createLoginHref = (currentPathname: string, search: string) =>
    currentPathname === HOME_PATH ? LOGIN_PATH : `${LOGIN_PATH}?${new URLSearchParams({ [NEXT_QUERY_KEY]: `${currentPathname}${search}` })}`

const isModifiedClick = (event: MouseEvent<HTMLAnchorElement>) =>
    event.button !== PRIMARY_BUTTON || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey

export const LoginCell: FC = () => {
    const router = useRouter()
    const pathname = usePathname()

    const isLoginPage = pathname === LOGIN_PATH

    const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
        if (isModifiedClick(event)) return

        event.preventDefault()
        if (isLoginPage) return

        router.push(createLoginHref(window.location.pathname, window.location.search))
    }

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
            <Link
                href={isLoginPage ? LOGIN_PATH : createLoginHref(pathname, '')}
                onClick={handleClick}
                aria-label='로그인'
                aria-current={isLoginPage ? 'page' : undefined}>
                <LogIn aria-hidden='true' />
                <span className='hidden sm:inline'>로그인</span>
            </Link>
        </Button>
    )
}
