import type { FC } from 'react'
import { MediaImage } from '@sharpening/shadcn/components/media-image'
import { LOG_PROFILE } from '@entities/owner.constant'
import { LogInfoCollapsible } from '@features/log/log-info-collapsible.client'
import { LogProfileIdentity } from '@widgets/log/log-profile-identity'
import { LogProfileInfo } from '@widgets/log/log-profile-info'

export const LogProfile: FC = () => (
    <section aria-label='로그 작성자 프로필' data-slot='log-profile' className='flex flex-col border-border bg-card xl:border-b'>
        <div data-slot='log-profile-compact' className='flex flex-col md:hidden'>
            <LogProfileIdentity avatarClassName='size-10' className='items-center px-3.5 py-3' />
            <LogInfoCollapsible label='프로필 정보'>
                <LogProfileInfo className='border-t border-border' />
            </LogInfoCollapsible>
        </div>
        <div data-slot='log-profile-full' className='hidden md:grid md:grid-cols-[var(--sp-dim-sidebar-width)_minmax(0,1fr)] xl:grid-cols-1'>
            <div className='h-28 border-b border-border md:col-span-2 xl:col-span-1 xl:aspect-3/1 xl:h-auto'>
                <MediaImage
                    src={LOG_PROFILE.bannerSrc}
                    alt=''
                    loading='lazy'
                    containerClassName='size-full'
                    className='size-full object-cover object-[50%_40%]'
                />
            </div>
            <LogProfileIdentity className='border-border p-4 md:border-e xl:border-e-0 xl:border-b' />
            <LogProfileInfo />
        </div>
    </section>
)
