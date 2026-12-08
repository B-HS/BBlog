import { ThemeChanger } from '@features/theme/theme-changer'
import { Button } from '@sharpening/shadcn/components/button'
import { Github } from '@ui/icons/github'
import { AuthenticatedNavs } from '@widgets/layout/auth-nav'
import { SiteNav } from '@widgets/layout/site-nav'
import Link from 'next/link'
import { FC } from 'react'

export const LayoutHeader: FC = () => {
    return (
        <header
            data-slot='site-header'
            data-sticky-chrome='header'
            className='sticky top-0 z-30 flex h-header-mobile shrink-0 items-stretch justify-between border-b border-border bg-sidebar px-0 md:h-header'>
            <div className='flex h-full min-w-0 flex-1 items-stretch overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'>
                <Link
                    href='/'
                    className='inline-flex h-full w-36 shrink-0 items-center border-e border-border px-3.5 font-mono text-xs leading-none font-semibold tracking-tight text-foreground transition-colors outline-none hover:bg-muted/60 focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring md:w-rail'>
                    Hyunseok
                </Link>
                <SiteNav />
            </div>
            <div className='flex h-full shrink-0 items-stretch gap-0'>
                <AuthenticatedNavs />
                <Button asChild variant='ghost' size='bar-icon' className='border-s border-border'>
                    <a href='https://github.com/B-HS' aria-label='GitHub 프로필'>
                        <Github className='size-3.5' />
                    </a>
                </Button>
                <ThemeChanger />
            </div>
        </header>
    )
}
