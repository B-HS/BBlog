'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { FC } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'
import { HEADER_CELL_STATE_CLASS } from '@features/site-header/header-cell-state-class.constant'
import { SITE_TRACK } from '@lib/layout/site-track.constant'

const SITE_NAV_ITEMS = [
    { id: 'article', label: '글', href: '/article' },
    { id: 'log', label: '로그', href: '/log' },
] as const

const NAV_CELL_CLASS =
    'inline-flex h-full min-w-0 shrink-0 items-center justify-center rounded-none border-e border-border px-0 text-2xs leading-none font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring xl:justify-start xl:px-3.5'

const readCurrentState = (pathname: string, href: string) => {
    if (pathname === href) return 'page'

    return pathname.startsWith(`${href}/`) ? 'true' : undefined
}

export const SiteNav: FC = () => {
    const pathname = usePathname()

    return (
        <nav aria-label='사이트 메뉴' className='flex h-full min-w-0 items-stretch'>
            {SITE_NAV_ITEMS.map((item) => {
                const currentState = readCurrentState(pathname, item.href)

                return (
                    <Link
                        key={item.id}
                        href={item.href}
                        aria-current={currentState}
                        className={cn(
                            NAV_CELL_CLASS,
                            SITE_TRACK.NAV_CELL,
                            currentState ? HEADER_CELL_STATE_CLASS.ACTIVE : HEADER_CELL_STATE_CLASS.IDLE,
                        )}>
                        {item.label}
                    </Link>
                )
            })}
        </nav>
    )
}
