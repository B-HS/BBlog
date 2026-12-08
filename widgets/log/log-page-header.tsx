'use client'

import { useSession } from '@entities/auth.client'
import { LogInfoList } from '@features/log/log-info-list'
import BannerImage from '@lib/images/banner.jpeg'
import UserProfileImage from '@lib/images/seyanaprofile.png'
import { Avatar, AvatarFallback, AvatarImage } from '@sharpening/shadcn/components/avatar'
import { Image } from '@ui/image'
import type { User } from 'better-auth'
import dayjs from 'dayjs'
import type { FC } from 'react'

export const LogPageHeader: FC = () => {
    const { data: session } = useSession()
    const user = session?.user as (User & { role?: string }) | undefined

    return (
        <aside aria-label='로그 프로필' className='flex shrink-0 flex-col bg-sidebar lg:w-rail lg:border-e'>
            <div className='relative h-40 border-b border-border lg:h-36'>
                <Image
                    src={BannerImage.src}
                    alt='Log Banner'
                    fill
                    priority
                    sizes='(min-width: 1024px) 256px, 100vw'
                    className='pointer-events-none object-cover select-none'
                />
            </div>
            <section className='flex items-start gap-3 border-b border-border bg-card p-4'>
                <Avatar className='size-11 shrink-0'>
                    <AvatarImage src={UserProfileImage.src} alt='Profile picture' />
                    <AvatarFallback>{user?.name}</AvatarFallback>
                </Avatar>
                <div className='flex min-w-0 flex-1 flex-col gap-1'>
                    {user?.name && <h2 className='min-w-0 truncate text-sm font-semibold text-foreground'>{user.name}</h2>}
                    {user?.email && <p className='truncate font-mono text-2xs text-muted-foreground'>{user.email}</p>}
                    <p lang='ja' className='mt-1 text-xs leading-relaxed text-muted-foreground'>
                        テッテレー
                    </p>
                </div>
            </section>
            <LogInfoList logInfo={{ createdAt: dayjs('2023-04-01').toDate(), location: 'South Korea @ Seoul' }} />
        </aside>
    )
}
