import { LinkGroup as SharpeningLinkGroup } from '@sharpening/shadcn/components/link-group'
import { FC } from 'react'
import type { LinkItem } from '@lib/constants'

type LinkGroupProps = {
    title: string
    links: LinkItem[]
}

export const LinkGroup: FC<LinkGroupProps> = ({ title, links }) => (
    <section className='border-b border-border bg-card p-3'>
        <h2 className='sp-eyebrow mb-2'>{title}</h2>
        <SharpeningLinkGroup
            aria-label={title}
            links={links.map((link) => ({ id: link.url, label: link.label, href: link.url, icon: <link.icon />, isExternal: false }))}
            variant='bordered'
            showLabels
            className='w-full flex-col [&>a]:border-e-0 [&>a]:border-b [&>a]:last:border-b-0'
        />
    </section>
)
