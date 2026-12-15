'use client'

import { Trash2 } from 'lucide-react'
import type { FC } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@sharpening/shadcn/components/avatar'
import { Button } from '@sharpening/shadcn/components/button'
import { MediaImage } from '@sharpening/shadcn/components/media-image'
import type { LogEntry } from '@features/log/log-entry.type'

type LogEntryRowProps = {
    entry: LogEntry
    avatarSrc: string
    canDelete: boolean
    onRequestDelete: (id: string) => void
    onOpenImage: (entry: LogEntry, index: number) => void
}

export const LogEntryRow: FC<LogEntryRowProps> = ({ entry, avatarSrc, canDelete, onRequestDelete, onOpenImage }) => (
    <li data-slot='log-entry' className='flex flex-col gap-3 border-b border-border px-3.5 py-3.5 last:border-b-0 sm:px-4'>
        <header className='flex items-center justify-between gap-3'>
            <div className='flex min-w-0 items-center gap-3'>
                <Avatar className='size-8'>
                    <AvatarImage src={avatarSrc} alt='' />
                    <AvatarFallback>HB</AvatarFallback>
                </Avatar>
                <div className='flex min-w-0 flex-col'>
                    <span className='truncate text-xs leading-tight font-semibold text-foreground'>{entry.authorName}</span>
                    <time className='font-mono text-2xs leading-tight text-muted-foreground tabular-nums'>{entry.createdAtLabel}</time>
                </div>
            </div>
            {canDelete ? (
                <Button
                    type='button'
                    variant='ghost'
                    size='icon-xs'
                    data-slot='log-delete'
                    aria-label='메시지 삭제'
                    onClick={() => onRequestDelete(entry.id)}
                    className='text-muted-foreground hover:text-foreground'>
                    <Trash2 aria-hidden='true' />
                </Button>
            ) : null}
        </header>
        <div className='grid gap-x-8 gap-y-3 2xl:grid-cols-[minmax(0,40rem)_auto] 2xl:items-start'>
            <p className='min-w-0 text-sm wrap-anywhere leading-relaxed whitespace-pre-wrap text-foreground'>{entry.body}</p>
            {entry.images.length > 0 ? (
                <ul aria-label='첨부 이미지' className='grid grid-cols-4 gap-2 sm:flex sm:flex-wrap 2xl:grid 2xl:grid-cols-[repeat(2,6rem)]'>
                    {entry.images.map((image, index) => (
                        <li key={image.id} className='contents'>
                            <button
                                type='button'
                                data-slot='log-image-trigger'
                                aria-label={`첨부 이미지 ${index + 1} 크게 보기`}
                                onClick={() => onOpenImage(entry, index)}
                                className='aspect-square w-full overflow-hidden border border-border bg-background outline-none transition-opacity hover:opacity-85 focus-visible:border-ring sm:size-24'>
                                <MediaImage
                                    src={image.url}
                                    alt={`첨부 이미지 ${index + 1}`}
                                    containerClassName='size-full'
                                    className='size-full object-cover'
                                />
                            </button>
                        </li>
                    ))}
                </ul>
            ) : null}
        </div>
    </li>
)
