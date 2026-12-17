import type { FC } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'
import { formatLinkHost } from '@lib/format/link-host'
import type { LogProfileInfoItem } from '@widgets/log/log-profile-info-items'

type LogProfileFactsProps = { items: readonly LogProfileInfoItem[]; className?: string }

export const LogProfileFacts: FC<LogProfileFactsProps> = ({ items, className }) => (
    <dl data-slot='log-profile-facts' className={cn('grid min-w-0 grid-cols-2 gap-px bg-border xl:flex xl:gap-0 xl:bg-card', className)}>
        {items.map(({ id, label, value, href, isMono, Icon }) => (
            <div
                key={id}
                className='flex min-w-0 flex-col justify-center gap-1.5 bg-card px-3.5 py-3 xl:not-last:w-bar-cell xl:not-last:shrink-0 xl:not-last:border-e xl:not-last:border-border xl:last:flex-1'>
                <dt className='inline-flex min-w-0 items-center gap-1.5 text-2xs leading-none text-muted-foreground [&_svg]:block [&_svg]:size-3 [&_svg]:shrink-0'>
                    <Icon aria-hidden='true' />
                    <span className='truncate'>{label}</span>
                </dt>
                <dd className={cn('min-w-0 truncate text-xs leading-normal font-semibold text-foreground', isMono && 'font-mono tabular-nums')}>
                    {href ? (
                        <a
                            href={href}
                            target='_blank'
                            rel='noopener noreferrer'
                            className='underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground'>
                            {formatLinkHost(href)}
                        </a>
                    ) : (
                        value
                    )}
                </dd>
            </div>
        ))}
    </dl>
)
