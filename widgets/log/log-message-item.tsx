'use client'

import type { GetMessagesByUserIdResponse } from '@entities/message'
import UserProfileImage from '@lib/images/seyanaprofile.png'
import { Avatar, AvatarFallback, AvatarImage } from '@sharpening/shadcn/components/avatar'
import { Button } from '@sharpening/shadcn/components/button'
import { Image } from '@ui/image'
import dayjs from 'dayjs'
import { Trash2 } from 'lucide-react'
import type { FC } from 'react'

type LogMessage = GetMessagesByUserIdResponse['content'][number]

type LogMessageItemProps = {
    message: LogMessage
    canDelete: boolean
    onDeleteClick: (messageId: string) => void
    onImageClick: (images: LogMessage['images'], initialIndex: number) => void
}

export const LogMessageItem: FC<LogMessageItemProps> = ({ message, canDelete, onDeleteClick, onImageClick }) => {
    return (
        <article className='flex flex-col gap-2.5 border-b border-border p-4'>
            <header className='flex items-center justify-between gap-2'>
                <div className='flex min-w-0 items-center gap-2.5'>
                    <Avatar className='size-8 shrink-0'>
                        <AvatarImage src={UserProfileImage.src} alt={message.user.name} />
                        <AvatarFallback>{message.user.name}</AvatarFallback>
                    </Avatar>
                    <div className='flex min-w-0 flex-col'>
                        <span className='truncate text-xs font-semibold text-foreground'>{message.user.name}</span>
                        <time dateTime={dayjs(message.createdAt).format()} className='font-mono text-3xs text-muted-foreground tabular-nums'>
                            {dayjs(message.createdAt).format('YYYY. MM. DD HH:mm:ss A')}
                        </time>
                    </div>
                </div>
                {canDelete && (
                    <Button type='button' variant='ghost' size='icon-xs' aria-label='메시지 삭제' onClick={() => onDeleteClick(message.id)}>
                        <Trash2 className='size-3.5 text-muted-foreground' />
                    </Button>
                )}
            </header>
            {message.images.length > 0 && (
                <div className='flex flex-wrap gap-2 border border-border bg-muted/25 p-2'>
                    {message.images.map((image, imageIndex) => (
                        <button
                            key={image.id}
                            type='button'
                            aria-label='이미지 크게 보기'
                            onClick={() => onImageClick(message.images, imageIndex)}
                            className='overflow-hidden border border-border bg-background transition-opacity outline-none hover:opacity-85 focus-visible:border-ring'>
                            <Image priority src={image.url} alt={image.id} width={200} height={200} className='h-24 w-32 object-cover' />
                        </button>
                    ))}
                </div>
            )}
            <p className='text-xs leading-relaxed whitespace-pre-wrap text-foreground'>{message.body}</p>
        </article>
    )
}
