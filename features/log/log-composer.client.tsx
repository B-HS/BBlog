'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { ImageIcon, Send, X } from 'lucide-react'
import { use, useRef, useState, type ChangeEvent, type FC } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { Avatar, AvatarFallback, AvatarImage } from '@sharpening/shadcn/components/avatar'
import { Button } from '@sharpening/shadcn/components/button'
import { MediaImage } from '@sharpening/shadcn/components/media-image'
import { Spinner } from '@sharpening/shadcn/components/spinner'
import { Textarea } from '@sharpening/shadcn/components/textarea'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { ImageAsset } from '@entities/image.schema'
import { uploadBlogImage } from '@entities/image.client'
import { createMessageAction } from '@entities/message.action'
import { LogFeedContext } from '@features/log/log-feed-context.client'
import {
    LOG_BODY_MAX_LENGTH,
    LOG_IMAGE_MAX_BYTES,
    LOG_IMAGE_MIME_TYPES,
    LOG_PUBLISH_ERROR_FALLBACK,
    LOG_PUBLISH_ERROR_MESSAGE,
    LOG_TOAST,
    LOG_UPLOAD_ERROR_FALLBACK,
    LOG_UPLOAD_ERROR_MESSAGE,
} from '@features/log/log-feed.constant'
import { useViewer } from '@features/state/use-viewer.client'
import { ApiError } from '@lib/api/api-error'
import { runServerAction } from '@lib/api/run-server-action'
import { SITE_TRACK } from '@lib/layout/site-track.constant'
import { QUERY_KEY } from '@lib/query/query-key'

const composerSchema = z.object({ body: z.string().trim().min(1).max(LOG_BODY_MAX_LENGTH) })

type ComposerValues = z.infer<typeof composerSchema>

const COMPOSER_DEFAULT_VALUES: ComposerValues = { body: '' }

type LogComposerProps = {
    authorName: string
    avatarSrc: string
}

type Attachment = Pick<ImageAsset, 'id' | 'url'>

const toUploadErrorMessage = (reason: unknown) =>
    (reason instanceof ApiError ? LOG_UPLOAD_ERROR_MESSAGE[reason.code] : undefined) ?? LOG_UPLOAD_ERROR_FALLBACK

export const LogComposer: FC<LogComposerProps> = ({ authorName, avatarSrc }) => {
    const fileInputRef = useRef<HTMLInputElement>(null)

    const [attachments, setAttachments] = useState<Attachment[]>([])
    const [isUploading, setIsUploading] = useState(false)
    const [isPublishing, setIsPublishing] = useState(false)

    const viewer = useViewer()
    const queryClient = useQueryClient()
    const { resetAppended } = use(LogFeedContext)
    const { control, handleSubmit, reset, formState } = useForm<ComposerValues>({
        resolver: zodResolver(composerSchema),
        mode: 'onChange',
        defaultValues: COMPOSER_DEFAULT_VALUES,
    })
    const body = useWatch({ control, name: 'body' })
    const isBusy = isUploading || isPublishing

    const handleFilesSelected = async (event: ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(event.target.files ?? [])
        event.target.value = ''
        if (files.length === 0) return

        if (files.some((file) => !LOG_IMAGE_MIME_TYPES.includes(file.type))) {
            toast.error(LOG_UPLOAD_ERROR_MESSAGE.BLOG_IMAGE_INVALID_TYPE)
            return
        }

        if (files.some((file) => file.size > LOG_IMAGE_MAX_BYTES)) {
            toast.error(LOG_UPLOAD_ERROR_MESSAGE.BLOG_IMAGE_TOO_LARGE)
            return
        }

        setIsUploading(true)
        const results = await Promise.allSettled(files.map(uploadBlogImage))
        setIsUploading(false)

        const uploaded = results.flatMap((result) => (result.status === 'fulfilled' ? [{ id: result.value.id, url: result.value.url }] : []))
        const failure = results.find((result) => result.status === 'rejected')

        if (uploaded.length > 0) {
            setAttachments((previous) => [...previous, ...uploaded])
            toast.success(LOG_TOAST.UPLOADED(uploaded.length))
            await queryClient.invalidateQueries({ queryKey: QUERY_KEY.VIEWER.IMAGES })
        }

        if (failure) toast.error(toUploadErrorMessage(failure.reason))
    }

    const handlePublish = handleSubmit(async (values) => {
        setIsPublishing(true)
        const result = await runServerAction(() => createMessageAction({ body: values.body.trim(), imageIds: attachments.map((image) => image.id) }))
        setIsPublishing(false)

        if (!result.ok) {
            toast.error(LOG_PUBLISH_ERROR_MESSAGE[result.code] ?? LOG_PUBLISH_ERROR_FALLBACK)
            return
        }

        reset(COMPOSER_DEFAULT_VALUES)
        setAttachments([])
        resetAppended()
        toast.success(LOG_TOAST.PUBLISHED)
    })

    if (viewer.status !== 'admin') return null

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
                        <Controller
                            name='body'
                            control={control}
                            render={({ field }) => (
                                <Textarea
                                    {...field}
                                    id='log-composer-body'
                                    rows={3}
                                    placeholder='메시지 작성'
                                    disabled={isBusy}
                                    className='min-h-20 resize-none text-sm'
                                />
                            )}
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
                                            onClick={() => setAttachments((previous) => previous.filter((item) => item.id !== image.id))}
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
                <input
                    ref={fileInputRef}
                    type='file'
                    accept={LOG_IMAGE_MIME_TYPES.join(',')}
                    multiple
                    hidden
                    data-slot='log-attach-input'
                    onChange={handleFilesSelected}
                />
                <Button
                    type='button'
                    variant='ghost'
                    size='bar'
                    data-slot='log-attach'
                    aria-busy={isUploading}
                    disabled={isBusy}
                    onClick={() => fileInputRef.current?.click()}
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
                    <span className={cn(body.length > 0 && 'text-foreground')}>{body.length}</span>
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
