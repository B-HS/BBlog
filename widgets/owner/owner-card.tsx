import { ArrowUpRight } from 'lucide-react'
import type { FC } from 'react'
import { UserCard } from '@sharpening/shadcn/components/user-card'
import { cn } from '@sharpening/shadcn/lib/cn'
import { OWNER_AVATAR_SRC } from '@entities/owner.constant'
import { getSiteSettings } from '@entities/site-settings'
import { toExternalLinkItem } from '@entities/to-external-link-item'
import { formatLinkHost } from '@lib/format/link-host'
import { LinkRow } from '@widgets/link-row/link-row'
import { LinkRowList } from '@widgets/link-row/link-row-list'

type OwnerCardProps = {
    className?: string
}

export const OwnerCard: FC<OwnerCardProps> = async ({ className }) => {
    const { profile, about } = await getSiteSettings()
    const links = about.map(toExternalLinkItem)

    return (
        <div data-slot='owner-card' className={cn('flex flex-col bg-card', className)}>
            <UserCard
                name={profile.name}
                handle={profile.handle}
                roleLabel={profile.roleLabel}
                bio={profile.tagline}
                avatarSrc={OWNER_AVATAR_SRC}
                className='border-0'
            />
            {links.length > 0 ? (
                <LinkRowList aria-label={`${profile.name} 링크`} className='border-t border-border'>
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
