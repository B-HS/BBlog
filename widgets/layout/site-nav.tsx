'use client'

import { cn } from '@sharpening/shadcn/lib/cn'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { FC } from 'react'

const SITE_NAV_ITEMS = [
    { href: '/article', label: 'Articles' },
    { href: '/log', label: 'Log' },
] as const

const NAV_CELL_CLASS =
    'inline-flex h-full min-w-0 shrink-0 items-center gap-1.5 rounded-none border-e border-border px-2.5 text-2xs leading-none font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring sm:px-3 xl:w-bar-cell'
const NAV_CELL_ACTIVE_CLASS = 'bg-foreground text-background'
const NAV_CELL_IDLE_CLASS = 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'

const getCurrentState = (pathname: string, href: string) => {
    if (pathname === href) {
        return 'page'
    }

    return pathname.startsWith(`${href}/`) ? 'true' : undefined
}

export const SiteNav: FC = () => {
    const pathname = usePathname()

    return (
        <nav aria-label='사이트 메뉴' className='flex h-full min-w-0 items-stretch'>
            {SITE_NAV_ITEMS.map(({ href, label }) => {
                const currentState = getCurrentState(pathname, href)

                return (
                    <Link
                        key={href}
                        href={href}
                        aria-current={currentState}
                        className={cn(NAV_CELL_CLASS, currentState ? NAV_CELL_ACTIVE_CLASS : NAV_CELL_IDLE_CLASS)}>
                        {label}
                    </Link>
                )
            })}
        </nav>
    )
}
