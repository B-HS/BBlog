import { BLOG_DESCRIPTION, INFORMATION_LINKS, USER_INFO } from '@lib/constants'
import { LinkGroup } from '@sharpening/shadcn/components/link-group'
import { UserCard as SharpeningUserCard } from '@sharpening/shadcn/components/user-card'
import { cn } from '@sharpening/shadcn/lib/cn'
import { type FC } from 'react'

type UserCardProps = {
    className?: string
}

export const UserCard: FC<UserCardProps> = ({ className }) => {
    return (
        <div data-slot='author-card' className={cn('flex flex-col', className)}>
            <SharpeningUserCard
                name={USER_INFO.name}
                handle={USER_INFO.email}
                bio={BLOG_DESCRIPTION}
                avatarSrc={USER_INFO.image}
                className='border-0'
            />
            <div className='border-t border-border bg-card p-3'>
                <p className='sp-eyebrow mb-2'>Links</p>
                <LinkGroup
                    aria-label={`${USER_INFO.name} 링크`}
                    links={INFORMATION_LINKS.map((link) => ({ id: link.url, label: link.label, href: link.url, icon: <link.icon /> }))}
                    variant='bordered'
                    showLabels
                    className='w-full flex-col [&>a]:border-e-0 [&>a]:border-b [&>a]:last:border-b-0'
                />
            </div>
        </div>
    )
}
