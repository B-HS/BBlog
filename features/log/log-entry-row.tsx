import type { FC } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@sharpening/shadcn/components/avatar'
import type { LogEntry } from '@features/log/log-entry.type'
import { LogEntryDelete } from '@features/log/log-entry-delete.client'
import { LogEntryImages } from '@features/log/log-entry-images.client'

type LogEntryRowProps = {
    entry: LogEntry
    avatarSrc: string
}

export const LogEntryRow: FC<LogEntryRowProps> = ({ entry, avatarSrc }) => (
    <li id={`log-${entry.id}`} data-slot='log-entry' className='flex flex-col border-b border-border last:flex-1 xl:flex-row'>
        <header className='px-3.5 pt-3.5 xl:w-rail xl:shrink-0 xl:border-e xl:border-border xl:pb-3.5'>
            <div className='flex h-8 items-center justify-between gap-3'>
                <div className='flex min-w-0 items-center gap-3'>
                    <Avatar className='size-8'>
                        <AvatarImage src={avatarSrc} alt='' />
                        <AvatarFallback>HB</AvatarFallback>
                    </Avatar>
                    <div className='flex min-w-0 flex-col'>
                        <span className='truncate text-xs leading-tight font-semibold text-foreground'>{entry.authorName}</span>
                        <time dateTime={entry.dateTime} className='font-mono text-2xs leading-tight text-muted-foreground tabular-nums'>
                            {entry.createdAtLabel}
                        </time>
                    </div>
                </div>
                <LogEntryDelete entryId={entry.id} />
            </div>
        </header>
        <div className='flex min-w-0 flex-1 flex-col gap-3 px-3.5 pt-3 pb-3.5 xl:pt-3.5'>
            <p className='min-w-0 text-sm wrap-anywhere leading-relaxed whitespace-pre-wrap text-foreground'>{entry.body}</p>
            {entry.images.length > 0 ? <LogEntryImages images={entry.images} /> : null}
        </div>
    </li>
)
