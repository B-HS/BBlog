import type { FC } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@sharpening/shadcn/components/avatar'
import { cn } from '@sharpening/shadcn/lib/cn'
import { LOG_PROFILE } from '@entities/owner.constant'

type LogProfileIdentityProps = {
    avatarClassName?: string
    className?: string
}

export const LogProfileIdentity: FC<LogProfileIdentityProps> = ({ avatarClassName, className }) => (
    <div className={cn('flex items-start gap-3', className)}>
        <Avatar className={cn('size-14', avatarClassName)}>
            <AvatarImage src={LOG_PROFILE.avatarSrc} alt={LOG_PROFILE.name} />
            <AvatarFallback>HB</AvatarFallback>
        </Avatar>
        <div className='flex min-w-0 flex-1 flex-col gap-1'>
            <h2 className='truncate text-sm font-semibold text-foreground'>{LOG_PROFILE.name}</h2>
            <p lang={LOG_PROFILE.bioLang} className='text-xs leading-relaxed text-muted-foreground'>
                {LOG_PROFILE.bio}
            </p>
        </div>
    </div>
)
