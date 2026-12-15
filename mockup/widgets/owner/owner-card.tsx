import Link from 'next/link'
import { EyeOff, FilePenLine } from 'lucide-react'
import type { FC } from 'react'
import { UserCard } from '@sharpening/shadcn/components/user-card'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { getAdminPostCounts } from '@entities/home.mock'
import type { HomeStats } from '@entities/home.type'
import { BLOG_OWNER } from '@entities/owner.constant'
import { CountText } from '@features/state/count-text'

const OWNER_LINKS = BLOG_OWNER.links.map((link) => ({
    id: link.id,
    label: link.label,
    href: link.href,
    isExternal: link.isExternal,
    icon: <link.icon aria-hidden='true' />,
}))

const ADMIN_STATUS_LINKS = [
    { status: 'draft', label: '초안', Icon: FilePenLine, countKey: 'draftCount' },
    { status: 'hidden', label: '숨김', Icon: EyeOff, countKey: 'hiddenCount' },
] as const

type OwnerCardProps = {
    stats?: HomeStats
    adminPostCounts?: Awaited<ReturnType<typeof getAdminPostCounts>>
    className?: string
}

export const OwnerCard: FC<OwnerCardProps> = ({ stats, adminPostCounts, className }) => (
    <div data-slot='owner-card' className={cn('flex flex-col bg-card', className)}>
        <UserCard
            name={BLOG_OWNER.name}
            handle={BLOG_OWNER.handle}
            roleLabel={BLOG_OWNER.roleLabel}
            bio={BLOG_OWNER.bio}
            avatarSrc={BLOG_OWNER.avatarSrc}
            stats={
                stats
                    ? [
                          { label: 'POSTS', value: stats.postCount },
                          { label: 'LOGS', value: stats.logCount },
                          { label: 'TOPICS', value: stats.topicCount },
                      ]
                    : undefined
            }
            links={OWNER_LINKS}
            className='border-0'
        />
        {adminPostCounts ? (
            <nav aria-label='관리' className='flex h-9 items-stretch border-t border-border'>
                {ADMIN_STATUS_LINKS.map(({ status, label, Icon, countKey }) => (
                    <Link
                        key={status}
                        href={`/article?status=${status}`}
                        className='inline-flex flex-1 items-center justify-center gap-1.5 border-e border-border px-3 text-xs leading-none font-medium text-muted-foreground transition-colors outline-none last:border-e-0 hover:bg-muted/60 hover:text-foreground focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring [&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0'>
                        <Icon aria-hidden='true' />
                        <span>{label}</span>
                        <CountText value={adminPostCounts[countKey]} unit='편' className='text-xs' />
                    </Link>
                ))}
            </nav>
        ) : null}
    </div>
)
