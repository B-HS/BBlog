import type { FC } from 'react'
import { LogInfoList } from '@sharpening/shadcn/components/log-info-list'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { LogProfileInfoItem } from '@widgets/log/log-profile-info-items'

type LogProfileInfoProps = { items: readonly LogProfileInfoItem[]; className?: string }

export const LogProfileInfo: FC<LogProfileInfoProps> = ({ items, className }) => (
    <LogInfoList
        items={items.map(({ id, label, value, href, isMono, Icon }) => ({ id, label, value, href, isMono, icon: <Icon aria-hidden='true' /> }))}
        aria-label='프로필 정보'
        className={cn('border-0', className)}
    />
)
