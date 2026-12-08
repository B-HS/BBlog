'use client'

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@sharpening/shadcn/components/alert-dialog'
import { Avatar, AvatarFallback, AvatarImage } from '@sharpening/shadcn/components/avatar'
import { Badge } from '@sharpening/shadcn/components/badge'
import { Button } from '@sharpening/shadcn/components/button'
import { Checkbox } from '@sharpening/shadcn/components/checkbox'
import { Textarea } from '@sharpening/shadcn/components/textarea'
import { cn } from '@sharpening/shadcn/lib/cn'
import dayjs from 'dayjs'
import 'dayjs/locale/ko'
import relativeTime from 'dayjs/plugin/relativeTime'
import { Check, Lock, Pencil, Trash2, X } from 'lucide-react'
import { FC, useState } from 'react'
import type { CommentWithUser } from '@entities/comment'
import { useSession } from '@entities/auth.client'
import { useDeleteComment, useUpdateComment } from '@entities/comment.client'

dayjs.extend(relativeTime)
dayjs.locale('ko')

type CommentItemProps = {
    comment: CommentWithUser
    postId: number
}

const getInitials = (name: string) => {
    return name
        .split(' ')
        .map((word) => word.charAt(0))
        .join('')
        .toUpperCase()
        .slice(0, 2)
}

export const CommentItem: FC<CommentItemProps> = ({ comment, postId }) => {
    const { data: session } = useSession()
    const [isEditing, setIsEditing] = useState(false)
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
    const [editedComment, setEditedComment] = useState(comment.comment ?? '')
    const [editedIsHide, setEditedIsHide] = useState(comment.isHide ?? false)
    const { mutate: updateComment, isPending: isUpdating } = useUpdateComment()
    const { mutate: deleteComment, isPending: isDeleting } = useDeleteComment()

    const isOwner = session?.user?.id === comment.userId

    const handleUpdate = () => {
        if (!editedComment.trim()) return
        updateComment(
            { commentId: comment.commentId, postId, comment: editedComment, isHide: editedIsHide },
            {
                onSuccess: () => setIsEditing(false),
            },
        )
    }

    const handleCancelEdit = () => {
        setEditedComment(comment.comment ?? '')
        setEditedIsHide(comment.isHide ?? false)
        setIsEditing(false)
    }

    return (
        <li className='flex gap-3 border-b border-border p-4 last:border-b-0'>
            <Avatar className='size-8 shrink-0'>
                {comment.userImage && <AvatarImage src={comment.userImage} alt={comment.userName} />}
                <AvatarFallback>{getInitials(comment.userName)}</AvatarFallback>
            </Avatar>
            <div className='flex min-w-0 flex-1 flex-col gap-1.5'>
                <div className='flex items-center justify-between gap-2'>
                    <div className='flex min-w-0 items-center gap-2'>
                        <span className='truncate text-xs font-semibold text-foreground'>{comment.userName}</span>
                        <time dateTime={dayjs(comment.createdAt).format()} className='shrink-0 font-mono text-3xs text-muted-foreground tabular-nums'>
                            {dayjs(comment.createdAt).fromNow()}
                        </time>
                        {comment.isHide && (
                            <Badge variant='outline' className='gap-1'>
                                <Lock className='size-2.5' />
                                <span>비밀글</span>
                            </Badge>
                        )}
                    </div>
                    {isOwner && !isEditing && (
                        <div className='flex items-center gap-1 pointer-coarse:gap-5'>
                            <Button
                                type='button'
                                variant='ghost'
                                size='icon-xs'
                                aria-label='댓글 수정'
                                onClick={() => setIsEditing(true)}
                                disabled={isDeleting}>
                                <Pencil className='size-3' />
                            </Button>
                            <Button
                                type='button'
                                variant='ghost'
                                size='icon-xs'
                                aria-label='댓글 삭제'
                                onClick={() => setIsDeleteDialogOpen(true)}
                                disabled={isDeleting}>
                                <Trash2 className='size-3' />
                            </Button>
                        </div>
                    )}
                </div>
                {isEditing ? (
                    <div className='flex flex-col gap-2'>
                        <Textarea
                            aria-label='댓글 수정 입력'
                            value={editedComment}
                            onChange={(e) => setEditedComment(e.target.value)}
                            rows={3}
                            className='min-h-18 resize-none bg-background'
                            disabled={isUpdating}
                        />
                        <div className='flex items-center justify-between gap-2'>
                            <label className='inline-flex cursor-pointer items-center gap-2 text-xs leading-none text-muted-foreground'>
                                <Checkbox
                                    checked={editedIsHide}
                                    onCheckedChange={(checked) => setEditedIsHide(checked === true)}
                                    disabled={isUpdating}
                                />
                                <span>비밀글</span>
                            </label>
                            <div className='flex items-center gap-1.5'>
                                <Button type='button' variant='ghost' size='xs' onClick={handleCancelEdit} disabled={isUpdating}>
                                    <X className='size-3' />
                                    <span>취소</span>
                                </Button>
                                <Button type='button' size='xs' onClick={handleUpdate} disabled={isUpdating || !editedComment.trim()}>
                                    <Check className='size-3' />
                                    <span>{isUpdating ? '수정 중...' : '수정'}</span>
                                </Button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <p className={cn('text-xs leading-relaxed whitespace-pre-wrap', comment.isHide ? 'text-muted-foreground' : 'text-foreground')}>
                        {comment.comment || '비밀글입니다.'}
                    </p>
                )}
            </div>
            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>댓글 삭제</AlertDialogTitle>
                        <AlertDialogDescription>선택한 댓글을 삭제하면 복구할 수 없습니다. 계속하시겠습니까?</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>취소</AlertDialogCancel>
                        <AlertDialogAction onClick={() => deleteComment({ commentId: comment.commentId, postId })}>삭제</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </li>
    )
}
