import type { FC } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@sharpening/shadcn/components/avatar'
import { cn } from '@sharpening/shadcn/lib/cn'
import { LOG_AVATAR_SRC } from '@entities/owner.constant'

type LogProfileIdentityProps = {
    name: string
    bio: string
    avatarClassName?: string
    className?: string
}

const KANA_PATTERN = /[\p{Script=Hiragana}\p{Script=Katakana}]/u
const AVATAR_FALLBACK_LENGTH = 2
const WORD_SEPARATOR_PATTERN = /\s+/

export const LogProfileIdentity: FC<LogProfileIdentityProps> = ({ name, bio, avatarClassName, className }) => (
    <div className={cn('flex items-start gap-3', className)}>
        <Avatar className={cn('size-14', avatarClassName)}>
            <AvatarImage src={LOG_AVATAR_SRC} alt={name} />
            <AvatarFallback>
                {name
                    .split(WORD_SEPARATOR_PATTERN)
                    .map((word) => word.charAt(0))
                    .join('')
                    .slice(0, AVATAR_FALLBACK_LENGTH)
                    .toUpperCase()}
            </AvatarFallback>
        </Avatar>
        <div className='flex min-w-0 flex-1 flex-col gap-1'>
            <h2 className='truncate text-sm font-semibold text-foreground'>{name}</h2>
            {bio ? (
                <p lang={KANA_PATTERN.test(bio) ? 'ja' : undefined} className='text-xs leading-relaxed text-muted-foreground'>
                    {bio}
                </p>
            ) : null}
        </div>
    </div>
)
