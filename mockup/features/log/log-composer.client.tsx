'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { ImageIcon, Send, X } from 'lucide-react'
import { useRef, useState, type FC } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { Avatar, AvatarFallback, AvatarImage } from '@sharpening/shadcn/components/avatar'
import { Button } from '@sharpening/shadcn/components/button'
import { MediaImage } from '@sharpening/shadcn/components/media-image'
import { Spinner } from '@sharpening/shadcn/components/spinner'
import { Textarea } from '@sharpening/shadcn/components/textarea'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { LogEntryImage } from '@features/log/log-entry.type'
import { LOG_ATTACH_SAMPLES, LOG_BODY_MAX_LENGTH, LOG_MOCK_LATENCY_MS, LOG_TOAST } from '@features/log/log-feed.constant'
import { SITE_TRACK } from '@lib/layout/site-track.constant'

const composerSchema = z.object({ body: z.string().trim().min(1).max(LOG_BODY_MAX_LENGTH) })

type ComposerValues = z.infer<typeof composerSchema>

type LogComposerProps = {
    authorName: string
    avatarSrc: string
    onPublish: (draft: { body: string; images: LogEntryImage[] }) => void
}

export const LogComposer: FC<LogComposerProps> = ({ authorName, avatarSrc, onPublish }) => {
    const uploadSequenceRef = useRef(0)

    const [attachments, setAttachments] = useState<LogEntryImage[]>([])
    const [isUploading, setIsUploading] = useState(false)
    const [isPublishing, setIsPublishing] = useState(false)

    const { register, control, handleSubmit, reset, formState } = useForm<ComposerValues>({
        resolver: zodResolver(composerSchema),
        mode: 'onChange',
        defaultValues: { body: '' },
    })
    const body = useWatch({ control, name: 'body' })
    const length = body.length
    const isBusy = isUploading || isPublishing

    const handleAttach = () => {
        const sample = LOG_ATTACH_SAMPLES[uploadSequenceRef.current % LOG_ATTACH_SAMPLES.length]
        const id = `draft-image-${uploadSequenceRef.current}`
        uploadSequenceRef.current += 1
        setIsUploading(true)
        setTimeout(() => {
            setAttachments((previous) => [...previous, { id, ...sample }])
            setIsUploading(false)
            toast.success(LOG_TOAST.UPLOADED(1))
        }, LOG_MOCK_LATENCY_MS)
    }

    const handleRemove = (id: string) => setAttachments((previous) => previous.filter((image) => image.id !== id))

    const handlePublish = handleSubmit((values) => {
        setIsPublishing(true)
        setTimeout(() => {
            onPublish({ body: values.body.trim(), images: attachments })
            reset()
            setAttachments([])
            setIsPublishing(false)
            toast.success(LOG_TOAST.PUBLISHED)
        }, LOG_MOCK_LATENCY_MS)
    })

    return (
        <form data-slot='log-composer' noValidate onSubmit={handlePublish} className='flex shrink-0 flex-col border-b border-border bg-card'>
            <div className='flex flex-col xl:flex-row'>
                <div className='hidden xl:block xl:w-rail xl:shrink-0 xl:border-e xl:border-border xl:p-3.5'>
                    <div className='flex h-8 min-w-0 items-center gap-3'>
                        <Avatar className='size-8'>
                            <AvatarImage src={avatarSrc} alt='' />
                            <AvatarFallback>HB</AvatarFallback>
                        </Avatar>
                        <div className='flex min-w-0 flex-col'>
                            <span className='truncate text-xs leading-tight font-semibold text-foreground'>{authorName}</span>
                            <span className='truncate text-2xs leading-tight text-muted-foreground'>새 로그</span>
                        </div>
                    </div>
                </div>
                <div className='flex min-w-0 flex-1 items-start gap-3 p-3.5'>
                    <Avatar className='size-8 xl:hidden'>
                        <AvatarImage src={avatarSrc} alt={authorName} />
                        <AvatarFallback>HB</AvatarFallback>
                    </Avatar>
                    <div className='flex min-w-0 flex-1 flex-col gap-3'>
                        <label htmlFor='log-composer-body' className='sr-only'>
                            메시지 작성
                        </label>
                        <Textarea
                            id='log-composer-body'
                            rows={3}
                            placeholder='메시지 작성'
                            disabled={isBusy}
                            className='min-h-20 resize-none text-sm'
                            {...register('body')}
                        />
                        {attachments.length > 0 ? (
                            <ul aria-label='첨부한 이미지' className='flex flex-wrap gap-2'>
                                {attachments.map((image, index) => (
                                    <li key={image.id} className='relative size-20'>
                                        <MediaImage
                                            src={image.url}
                                            alt={`첨부 이미지 ${index + 1}`}
                                            containerClassName='size-full border border-border bg-background'
                                            className='size-full object-cover'
                                        />
                                        <Button
                                            type='button'
                                            variant='outline'
                                            size='icon-xs'
                                            aria-label={`첨부 이미지 ${index + 1} 제거`}
                                            disabled={isBusy}
                                            onClick={() => handleRemove(image.id)}
                                            className='absolute end-1 top-1 bg-popover'>
                                            <X aria-hidden='true' />
                                        </Button>
                                    </li>
                                ))}
                            </ul>
                        ) : null}
                    </div>
                </div>
            </div>
            <div className='flex h-9 items-stretch border-t border-border'>
                <Button
                    type='button'
                    variant='ghost'
                    size='bar'
                    data-slot='log-attach'
                    aria-busy={isUploading}
                    disabled={isBusy}
                    onClick={handleAttach}
                    className={cn(
                        'shrink-0 justify-start border-e border-border px-3.5 text-muted-foreground hover:text-foreground',
                        SITE_TRACK.RAIL,
                    )}>
                    {isUploading ? <Spinner label='이미지 올리는 중' className='size-3.5' /> : <ImageIcon aria-hidden='true' />}
                    이미지 첨부
                </Button>
                <span
                    data-slot='log-composer-count'
                    className='flex min-w-0 flex-1 items-center justify-end px-3.5 font-mono text-2xs tabular-nums text-muted-foreground'>
                    <span className={cn(length > 0 && 'text-foreground')}>{length}</span>
                    <span>&nbsp;/ {LOG_BODY_MAX_LENGTH}</span>
                </span>
                <div className={cn('flex shrink-0 items-stretch border-s border-border *:min-w-0 *:flex-1', SITE_TRACK.TEXT)}>
                    <Button
                        type='submit'
                        variant='signal'
                        size='bar'
                        data-slot='log-publish'
                        aria-label='게시'
                        disabled={!formState.isValid || isBusy}
                        className='px-0'>
                        {isPublishing ? (
                            <Spinner label='게시하는 중' className='size-3.5 text-signal-foreground' />
                        ) : (
                            <>
                                <Send aria-hidden='true' />
                                <span className='hidden sm:inline'>게시</span>
                            </>
                        )}
                    </Button>
                </div>
            </div>
        </form>
    )
}
