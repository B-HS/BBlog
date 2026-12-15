import type { FC } from 'react'
import { LogInfoList } from '@sharpening/shadcn/components/log-info-list'
import { cn } from '@sharpening/shadcn/lib/cn'
import { LOG_INFO_ICON, LOG_PROFILE } from '@entities/owner.constant'

type LogProfileInfoProps = { className?: string }

const INFO_ITEMS = LOG_PROFILE.infoItems.map(({ id, label, value, href, isMono }) => {
    const Icon = LOG_INFO_ICON[id as keyof typeof LOG_INFO_ICON]

    return { id, label, value, href, isMono, icon: <Icon aria-hidden='true' /> }
})

export const LogProfileInfo: FC<LogProfileInfoProps> = ({ className }) => (
    <LogInfoList items={INFO_ITEMS} aria-label='프로필 정보' className={cn('border-0', className)} />
)
