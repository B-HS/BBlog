'use client'

import { Lock, Pencil, Trash2 } from 'lucide-react'
import { useState, useTransition, type FC } from 'react'
import type { z } from 'zod'
import { Avatar, AvatarFallback, AvatarImage } from '@sharpening/shadcn/components/avatar'
import { Badge } from '@sharpening/shadcn/components/badge'
import { Button } from '@sharpening/shadcn/components/button'
import { Marker } from '@sharpening/shadcn/components/marker'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { CommentRecord } from '@entities/comment.schema'
import { CommentDeleteDialog } from '@features/comment/comment-delete-dialog.client'
import { CommentForm } from '@features/comment/comment-form.client'
import type { commentFormSchema } from '@features/comment/comment-form-schema'
import { CommentManageMenu } from '@features/comment/comment-manage-menu.client'
import type { CommentViewer } from '@features/comment/comment-view.type'
import { OWNER_USER_ID } from '@lib/constants'
import { formatDateTime, formatKstIso } from '@lib/format/date'

type CommentFormValues = z.infer<typeof commentFormSchema>

type CommentItemProps = {
    comment: CommentRecord
    viewer: CommentViewer | null
    onUpdate: (commentId: number, values: CommentFormValues) => Promise<boolean>
    onMakeSecret: (commentId: number) => Promise<void>
    onDelete: (commentId: number, isMine: boolean) => Promise<boolean>
}

const MASKED_COMMENT_LABEL = '비밀글입니다.'

export const CommentItem: FC<CommentItemProps> = ({ comment, viewer, onUpdate, onMakeSecret, onDelete }) => {
    const [isEditing, setIsEditing] = useState(false)
    const [isDeleteOpen, setIsDeleteOpen] = useState(false)
    const [isManaging, startManaging] = useTransition()

    const isMine = viewer?.id === comment.userId
    const canManage = Boolean(viewer?.isAdmin) && !isMine
    const isOwnerAuthor = comment.userId === OWNER_USER_ID
    const isMasked = comment.isHide && comment.comment === ''
    const isEdited = comment.updatedAt !== comment.createdAt

    const handleUpdate = async (values: CommentFormValues) => {
        const isSaved = await onUpdate(comment.commentId, values)
        if (isSaved) setIsEditing(false)

        return isSaved
    }

    const handleConfirmDelete = async () => {
        const isDeleted = await onDelete(comment.commentId, isMine)
        if (!isDeleted) setIsDeleteOpen(false)
    }

    return (
        <li data-slot='comment-item' className='flex min-w-0 gap-3 border-b border-border p-4'>
            <Avatar className='size-8'>
                {comment.userImage ? <AvatarImage src={comment.userImage} alt='' /> : null}
                <AvatarFallback>{comment.userName.trim().charAt(0)}</AvatarFallback>
            </Avatar>
            <div className='flex min-w-0 flex-1 flex-col gap-2'>
                <div className='flex min-w-0 items-start justify-between gap-3'>
                    <div className='flex min-w-0 flex-col gap-1'>
                        <p className='flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1'>
                            <span className='min-w-0 truncate text-xs leading-normal font-semibold text-foreground'>{comment.userName}</span>
                            {isOwnerAuthor ? <Marker tone='neutral' label='작성자' /> : null}
                            {comment.isHide ? (
                                <Badge variant='outline'>
                                    <Lock aria-hidden='true' />
                                    비밀
                                </Badge>
                            ) : null}
                        </p>
                        <p className='flex items-center gap-1.5 text-2xs leading-normal text-muted-foreground'>
                            <time dateTime={formatKstIso(comment.createdAt)} className='font-mono tabular-nums'>
                                {formatDateTime(comment.createdAt)}
                            </time>
                            {isEdited ? (
                                <>
                                    <span aria-hidden='true'>·</span>
                                    <span>수정됨</span>
                                </>
                            ) : null}
                        </p>
                    </div>
                    {isMine && !isEditing ? (
                        <div className='flex shrink-0 items-center gap-1 pointer-coarse:gap-5'>
                            <Button type='button' variant='ghost' size='icon-xs' aria-label='댓글 수정' onClick={() => setIsEditing(true)}>
                                <Pencil aria-hidden='true' />
                            </Button>
                            <Button type='button' variant='ghost' size='icon-xs' aria-label='댓글 삭제' onClick={() => setIsDeleteOpen(true)}>
                                <Trash2 aria-hidden='true' />
                            </Button>
                        </div>
                    ) : null}
                    {canManage ? (
                        <CommentManageMenu
                            authorName={comment.userName}
                            isSecret={comment.isHide}
                            isBusy={isManaging}
                            onMakeSecret={() =>
                                startManaging(async () => {
                                    await onMakeSecret(comment.commentId)
                                })
                            }
                            onRequestDelete={() => setIsDeleteOpen(true)}
                        />
                    ) : null}
                </div>
                {isEditing ? (
                    <CommentForm
                        idPrefix={`comment-${comment.commentId}-edit`}
                        defaultValues={{ comment: comment.comment, isHide: comment.isHide }}
                        submitLabel='수정'
                        rows={3}
                        onSubmit={handleUpdate}
                        onCancel={() => setIsEditing(false)}
                    />
                ) : (
                    <p className={cn('text-xs leading-relaxed whitespace-pre-wrap', isMasked ? 'text-muted-foreground' : 'text-foreground')}>
                        {isMasked ? MASKED_COMMENT_LABEL : comment.comment}
                    </p>
                )}
            </div>
            <CommentDeleteDialog
                isOpen={isDeleteOpen}
                targetLabel={isMine ? '이 댓글' : `${comment.userName} 님의 댓글`}
                onOpenChange={setIsDeleteOpen}
                onConfirm={handleConfirmDelete}
            />
        </li>
    )
}
