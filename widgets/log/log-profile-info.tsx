import type { FC } from 'react'
import { LogInfoList } from '@sharpening/shadcn/components/log-info-list'
import { cn } from '@sharpening/shadcn/lib/cn'
import { LOG_PROFILE_INFO_ITEMS } from '@widgets/log/log-profile-info-items'

type LogProfileInfoProps = { className?: string }

const INFO_ITEMS = LOG_PROFILE_INFO_ITEMS.map(({ id, label, value, href, isMono, Icon }) => ({
    id,
    label,
    value,
    href,
    isMono,
    icon: Icon ? <Icon aria-hidden='true' /> : undefined,
}))

export const LogProfileInfo: FC<LogProfileInfoProps> = ({ className }) => (
    <LogInfoList items={INFO_ITEMS} aria-label='프로필 정보' className={cn('border-0', className)} />
)
