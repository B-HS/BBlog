import type { FC } from 'react'
import { MediaImage } from '@sharpening/shadcn/components/media-image'
import { cn } from '@sharpening/shadcn/lib/cn'
import { LOG_PROFILE } from '@entities/owner.constant'
import { LogInfoCollapsible } from '@features/log/log-info-collapsible.client'
import { SITE_TRACK } from '@lib/layout/site-track.constant'
import { LogProfileFacts } from '@widgets/log/log-profile-facts'
import { LogProfileIdentity } from '@widgets/log/log-profile-identity'
import { LogProfileInfo } from '@widgets/log/log-profile-info'

export const LogProfile: FC = () => (
    <section aria-label='로그 작성자 프로필' data-slot='log-profile' className='flex shrink-0 flex-col border-b border-border bg-card'>
        <div data-slot='log-profile-compact' className='flex flex-col md:hidden'>
            <LogProfileIdentity avatarClassName='size-10' className='items-center px-3.5 py-3' />
            <LogInfoCollapsible label='프로필 정보'>
                <LogProfileInfo className='border-t border-border' />
            </LogInfoCollapsible>
        </div>
        <div data-slot='log-profile-full' className='hidden flex-col md:flex'>
            <div data-slot='log-profile-banner' className='h-32 border-b border-border bg-background'>
                <MediaImage
                    src={LOG_PROFILE.bannerSrc}
                    alt=''
                    containerClassName='size-full'
                    className='size-full scale-102 object-cover object-[50%_40%]'
                />
            </div>
            <div className='flex items-stretch'>
                <LogProfileIdentity
                    avatarClassName='size-10'
                    className={cn('shrink-0 items-center border-e border-border px-3.5 py-3', SITE_TRACK.RAIL)}
                />
                <LogProfileFacts className='flex-1' />
            </div>
        </div>
    </section>
)
