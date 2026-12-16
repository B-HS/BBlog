import { ArrowUpRight } from 'lucide-react'
import type { FC } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'
import { BLOG_OWNER } from '@entities/owner.constant'
import type { ExternalLinkItem } from '@entities/owner.type'
import { getSiteTools } from '@entities/tool'
import { SITE_TOOL_ICON_COMPONENT } from '@entities/tool-icon.constant'
import { formatLinkHost } from '@lib/format/link-host'
import { LineClipFrame } from '@lib/layout/line-clip-frame'
import { SITE_SPLIT } from '@lib/layout/site-track.constant'
import { SectionBar } from '@widgets/section-bar/section-bar'

const COPYRIGHT_TIME_ZONE = 'Asia/Seoul'

const FOOTER_GRID_CLASS = cn('grid gap-px border-t border-border bg-border bg-clip-padding md:grid-cols-2', SITE_SPLIT.XL_RAIL_CELL_GRID)
const FOOTER_SINGLE_GRID_CLASS = 'grid gap-px border-t border-border bg-border bg-clip-padding'

type FooterLinkSection = {
    id: string
    eyebrow: string
    title: string
    links: readonly ExternalLinkItem[]
    gridClassName: string
    hostClassName: string
}

const ABOUT_SECTION = {
    id: 'about',
    eyebrow: 'ABOUT',
    title: '소개',
    links: BLOG_OWNER.links,
    gridClassName: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-1',
    hostClassName: 'lg:block',
} as const satisfies FooterLinkSection

const TOOLS_SECTION = {
    id: 'tools',
    eyebrow: 'TOOLS',
    title: '도구',
    gridClassName: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 3xl:grid-cols-4 4xl:grid-cols-5',
    hostClassName: 'xl:block',
} as const satisfies Omit<FooterLinkSection, 'links'>

export const SiteFooter: FC = async () => {
    const tools = await getSiteTools()
    const copyrightYear = new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: COPYRIGHT_TIME_ZONE }).format(new Date())
    const toolLinks = tools.map((tool) => ({
        id: tool.slug,
        label: tool.label,
        href: tool.href,
        icon: SITE_TOOL_ICON_COMPONENT[tool.icon],
        isExternal: true,
    }))
    const hasTools = toolLinks.length > 0
    const sections: readonly FooterLinkSection[] = hasTools ? [ABOUT_SECTION, { ...TOOLS_SECTION, links: toolLinks }] : [ABOUT_SECTION]

    return (
        <footer data-slot='site-footer' className={hasTools ? FOOTER_GRID_CLASS : FOOTER_SINGLE_GRID_CLASS}>
            {sections.map((section) => (
                <nav key={section.id} aria-labelledby={`site-footer-${section.id}`} className='flex min-w-0 flex-col bg-sidebar'>
                    <SectionBar
                        eyebrow={section.eyebrow}
                        title={section.title}
                        titleId={`site-footer-${section.id}`}
                        count={section.links.length}
                        className='bg-sidebar'
                    />
                    <LineClipFrame>
                        <ul className={cn('-me-px -mb-px grid *:border-e *:border-b *:border-border', section.gridClassName)}>
                            {section.links.map((link) => (
                                <li key={link.id} className='flex min-w-0'>
                                    <a
                                        href={link.href}
                                        target={link.isExternal ? '_blank' : undefined}
                                        rel={link.isExternal ? 'noopener noreferrer' : undefined}
                                        className='flex min-w-0 flex-1 items-center gap-2.5 px-3.5 py-2.5 text-muted-foreground transition-colors outline-none hover:bg-muted/45 hover:text-foreground focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring [&_svg]:block [&_svg]:shrink-0'>
                                        <link.icon aria-hidden='true' className='size-3.5' />
                                        <span className='min-w-0 truncate text-xs leading-snug font-medium text-foreground'>{link.label}</span>
                                        <span
                                            className={cn(
                                                'hidden min-w-0 flex-1 truncate text-end font-mono text-2xs leading-normal',
                                                section.hostClassName,
                                            )}>
                                            {formatLinkHost(link.href)}
                                        </span>
                                        {link.isExternal ? <ArrowUpRight aria-hidden='true' className='ms-auto size-3' /> : null}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </LineClipFrame>
                </nav>
            ))}
            <p
                data-slot='site-footer-copyright'
                className='col-span-full flex h-9 items-center bg-sidebar px-3.5 text-2xs leading-none text-muted-foreground'>
                © <span className='ms-1 me-1.5 font-mono tabular-nums'>{copyrightYear}</span>
                {BLOG_OWNER.name}
            </p>
        </footer>
    )
}
