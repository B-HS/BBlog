import { ArrowUpRight } from 'lucide-react'
import type { FC } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'
import { BLOG_DESCRIPTION, BLOG_NAME, BLOG_OWNER, BLOG_TAGLINE, INFORMATION_LINKS, TOOL_LINKS } from '@entities/owner.constant'
import { MOCK_TODAY } from '@lib/constants'
import { SectionBar } from '@widgets/section-bar/section-bar'

const COPYRIGHT_YEAR = MOCK_TODAY.split('-')[0]

const FOOTER_LINK_SECTIONS = [
    { id: 'about', eyebrow: 'ABOUT', title: '소개', links: INFORMATION_LINKS, gridClassName: 'grid-cols-1 sm:grid-cols-3 md:grid-cols-1' },
    { id: 'tools', eyebrow: 'TOOLS', title: '도구', links: TOOL_LINKS, gridClassName: 'grid-cols-2 md:grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3' },
] as const

const toLinkHost = (href: string) => {
    const url = new URL(href)

    return url.pathname === '/' ? url.host : `${url.host}${url.pathname}`
}

export const SiteFooter: FC = () => (
    <footer
        data-slot='site-footer'
        className='grid gap-px border-t border-border bg-border md:grid-cols-[var(--sp-dim-sidebar-width)_minmax(0,1fr)_minmax(0,1fr)] xl:grid-cols-[var(--sp-dim-sidebar-width)_minmax(0,1fr)_minmax(0,2fr)] 2xl:grid-cols-[var(--sp-dim-sidebar-width)_minmax(0,1fr)_minmax(0,3fr)]'>
        <section aria-labelledby='site-footer-blog' className='flex flex-col bg-sidebar'>
            <SectionBar eyebrow='BLOG' title={BLOG_NAME} titleId='site-footer-blog' className='bg-sidebar' />
            <div className='flex flex-1 flex-col justify-between gap-4 px-3.5 py-3.5'>
                <div className='flex flex-col gap-1.5'>
                    <p className='text-xs leading-relaxed text-foreground'>{BLOG_TAGLINE}</p>
                    <p className='text-2xs leading-relaxed text-muted-foreground'>{BLOG_DESCRIPTION}</p>
                </div>
                <p className='text-2xs leading-none text-muted-foreground'>
                    © <span className='font-mono tabular-nums'>{COPYRIGHT_YEAR}</span> {BLOG_OWNER.name}
                </p>
            </div>
        </section>
        {FOOTER_LINK_SECTIONS.map((section) => (
            <nav key={section.id} aria-labelledby={`site-footer-${section.id}`} className='flex min-w-0 flex-col bg-sidebar'>
                <SectionBar
                    eyebrow={section.eyebrow}
                    title={section.title}
                    titleId={`site-footer-${section.id}`}
                    count={section.links.length}
                    className='bg-sidebar'
                />
                <div className='overflow-hidden'>
                    <ul className={cn('-me-px -mb-px grid *:border-e *:border-b *:border-border', section.gridClassName)}>
                        {section.links.map((link) => (
                            <li key={link.id} className='flex min-w-0'>
                                <a
                                    href={link.href}
                                    target='_blank'
                                    rel='noopener noreferrer'
                                    className='flex min-w-0 flex-1 items-center gap-2.5 px-3.5 py-2.5 text-muted-foreground transition-colors outline-none hover:bg-muted/45 hover:text-foreground focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring [&_svg]:block [&_svg]:shrink-0'>
                                    <link.icon aria-hidden='true' className='size-3.5' />
                                    <span className='min-w-0 flex-1 text-xs leading-snug font-medium text-foreground xl:flex-none xl:shrink-0'>
                                        {link.label}
                                    </span>
                                    <span className='ms-auto hidden min-w-0 truncate font-mono text-2xs leading-normal xl:block'>
                                        {toLinkHost(link.href)}
                                    </span>
                                    <ArrowUpRight aria-hidden='true' className='size-3' />
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>
            </nav>
        ))}
    </footer>
)
