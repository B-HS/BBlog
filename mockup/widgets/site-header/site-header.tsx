import Link from 'next/link'
import type { FC } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'
import { getAdminPostCounts } from '@entities/home.mock'
import { BRAND_LABEL } from '@entities/owner.constant'
import { getSession } from '@entities/session.mock'
import { LoginCell } from '@features/site-header/login-cell.client'
import { SiteNav } from '@features/site-header/site-nav.client'
import { ThemeCycle } from '@features/site-header/theme-cycle.client'
import { ViewerMenu } from '@features/site-header/viewer-menu.client'
import { WriteCell } from '@features/site-header/write-cell.client'
import { SITE_TRACK } from '@lib/layout/site-track.constant'

export const SiteHeader: FC = async () => {
    const session = await getSession()
    const isAdmin = session?.user.role === 'admin'
    const adminPostCounts = isAdmin ? await getAdminPostCounts() : undefined

    return (
        <header
            data-slot='site-header'
            data-sticky-chrome='header'
            className='sticky top-0 z-30 flex h-header-mobile shrink-0 items-stretch justify-between border-b border-border bg-sidebar md:h-header'>
            <div
                data-slot='site-header-scroll'
                className='flex h-full min-w-0 flex-1 items-stretch overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'>
                <Link
                    href='/'
                    data-slot='site-header-brand'
                    className={cn(
                        'inline-flex h-full shrink-0 items-center border-e border-border px-3.5 font-mono text-xs leading-none font-semibold tracking-tight text-foreground transition-colors outline-none hover:bg-muted/60 focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring',
                        SITE_TRACK.RAIL,
                    )}>
                    {BRAND_LABEL}
                </Link>
                <SiteNav />
            </div>
            <div data-slot='site-header-actions' className='flex h-full shrink-0 items-stretch'>
                {isAdmin ? <WriteCell /> : null}
                <ThemeCycle />
                {session ? <ViewerMenu user={session.user} adminPostCounts={adminPostCounts} /> : <LoginCell />}
            </div>
        </header>
    )
}
