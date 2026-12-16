import { ArrowUpRight } from 'lucide-react'
import type { FC } from 'react'
import { UserCard } from '@sharpening/shadcn/components/user-card'
import { cn } from '@sharpening/shadcn/lib/cn'
import { BLOG_OWNER } from '@entities/owner.constant'
import { getSiteLinks } from '@entities/site-link'
import { toExternalLinkItem } from '@entities/to-external-link-item'
import { formatLinkHost } from '@lib/format/link-host'
import { LinkRow } from '@widgets/link-row/link-row'
import { LinkRowList } from '@widgets/link-row/link-row-list'

type OwnerCardProps = {
    className?: string
}

export const OwnerCard: FC<OwnerCardProps> = async ({ className }) => {
    const links = (await getSiteLinks()).about.map(toExternalLinkItem)

    return (
        <div data-slot='owner-card' className={cn('flex flex-col bg-card', className)}>
            <UserCard
                name={BLOG_OWNER.name}
                handle={BLOG_OWNER.handle}
                roleLabel={BLOG_OWNER.roleLabel}
                bio={BLOG_OWNER.bio}
                avatarSrc={BLOG_OWNER.avatarSrc}
                className='border-0'
            />
            {links.length > 0 ? (
                <LinkRowList aria-label={`${BLOG_OWNER.name} 링크`} className='border-t border-border'>
                    {links.map((link) => (
                        <LinkRow
                            key={link.id}
                            href={link.href}
                            isExternal={link.isExternal}
                            leading={<link.icon aria-hidden='true' className='size-3.5 text-muted-foreground' />}
                            title={link.label}
                            trailing={
                                <>
                                    <span className='font-mono'>{formatLinkHost(link.href)}</span>
                                    {link.isExternal ? <ArrowUpRight aria-hidden='true' className='size-3' /> : null}
                                </>
                            }
                        />
                    ))}
                </LinkRowList>
            ) : null}
        </div>
    )
}
