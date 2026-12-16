'use client'

import { useRouter } from 'next/navigation'
import { Ellipsis, Eye, EyeOff, MessageSquare, MessageSquareOff, Pin, PinOff, Trash2, type LucideIcon } from 'lucide-react'
import { useState, useTransition, type FC, type MouseEvent } from 'react'
import { toast } from 'sonner'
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
import { Button } from '@sharpening/shadcn/components/button'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@sharpening/shadcn/components/dropdown-menu'
import { Spinner } from '@sharpening/shadcn/components/spinner'
import { deletePostAction, updatePostFlagsAction } from '@entities/post.action'
import type { PostFlags } from '@entities/post.schema'
import { POST_ADMIN_ERROR_FALLBACK, POST_ADMIN_ERROR_MESSAGE, POST_ADMIN_TOAST, POST_PATH } from '@features/post-detail/post-detail.constant'
import type { ApiFailureCode } from '@lib/api/api-response.schema'
import { runServerAction } from '@lib/api/run-server-action'

type PostAdminMenuProps = {
    postId: number
    initialFlags: PostFlags
    commentCount: number
    hiddenRedirectPath?: string
}

type FlagKey = keyof PostFlags

const FLAG_ACTIONS = [
    { key: 'isNotice', onLabel: '공지 해제', offLabel: '공지로 고정', OnIcon: PinOff, OffIcon: Pin },
    { key: 'isComment', onLabel: '댓글 닫기', offLabel: '댓글 열기', OnIcon: MessageSquareOff, OffIcon: MessageSquare },
    { key: 'isHide', onLabel: '숨김 해제', offLabel: '숨기기', OnIcon: Eye, OffIcon: EyeOff },
] as const satisfies readonly { key: FlagKey; onLabel: string; offLabel: string; OnIcon: LucideIcon; OffIcon: LucideIcon }[]

const toErrorMessage = (code: ApiFailureCode) => POST_ADMIN_ERROR_MESSAGE[code] ?? POST_ADMIN_ERROR_FALLBACK

export const PostAdminMenu: FC<PostAdminMenuProps> = ({ postId, initialFlags, commentCount, hiddenRedirectPath }) => {
    const [flags, setFlags] = useState(initialFlags)
    const [pendingFlag, setPendingFlag] = useState<FlagKey | null>(null)
    const [isDeleteOpen, setIsDeleteOpen] = useState(false)
    const [isDeleting, startDeleting] = useTransition()

    const router = useRouter()

    const handleToggleFlag = async (key: FlagKey) => {
        const nextValue = !flags[key]
        const patch: Partial<PostFlags> = { [key]: nextValue }

        setPendingFlag(key)
        const result = await runServerAction(() => updatePostFlagsAction(postId, patch))
        setPendingFlag(null)
        if (!result.ok) {
            toast.error(toErrorMessage(result.code))
            return
        }

        setFlags((previous) => ({ ...previous, ...patch }))
        toast.success(POST_ADMIN_TOAST.UPDATED)
        if (key === 'isHide' && nextValue && hiddenRedirectPath) router.replace(hiddenRedirectPath)
    }

    const handleConfirmDelete = (event: MouseEvent<HTMLButtonElement>) => {
        event.preventDefault()
        startDeleting(async () => {
            const result = await runServerAction(() => deletePostAction(postId))
            if (!result.ok) {
                toast.error(toErrorMessage(result.code))
                setIsDeleteOpen(false)
                return
            }

            toast.success(POST_ADMIN_TOAST.DELETED)
            router.push(POST_PATH.LIST)
        })
    }

    return (
        <>
            <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                    <Button
                        type='button'
                        variant='ghost'
                        size='bar-icon'
                        aria-label='글 관리 더보기'
                        className='text-muted-foreground hover:text-foreground'>
                        {pendingFlag ? <Spinner label='저장 중' className='size-3.5' /> : <Ellipsis aria-hidden='true' className='size-4' />}
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align='end' className='min-w-44'>
                    <DropdownMenuLabel>
                        글 관리 <span className='font-mono tabular-nums'>#{postId}</span>
                    </DropdownMenuLabel>
                    <DropdownMenuGroup>
                        {FLAG_ACTIONS.map(({ key, onLabel, offLabel, OnIcon, OffIcon }) => {
                            const isOn = flags[key]
                            const Icon = isOn ? OnIcon : OffIcon

                            return (
                                <DropdownMenuItem key={key} data-action={key} disabled={pendingFlag !== null} onSelect={() => handleToggleFlag(key)}>
                                    <Icon aria-hidden='true' />
                                    {isOn ? onLabel : offLabel}
                                </DropdownMenuItem>
                            )
                        })}
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                        data-action='delete-post'
                        onSelect={() => setIsDeleteOpen(true)}
                        className='text-destructive focus:text-destructive'>
                        <Trash2 aria-hidden='true' />
                        삭제
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
            <AlertDialog open={isDeleteOpen} onOpenChange={(nextOpen) => !isDeleting && setIsDeleteOpen(nextOpen)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>글 삭제</AlertDialogTitle>
                        <AlertDialogDescription>
                            이 글과 댓글 <span className='font-mono tabular-nums'>{commentCount}</span>개가 삭제됩니다. 삭제한 글은 되돌릴 수
                            없습니다.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isDeleting}>취소</AlertDialogCancel>
                        <AlertDialogAction disabled={isDeleting} onClick={handleConfirmDelete}>
                            {isDeleting ? <Spinner label='삭제 중' className='size-3.5 text-current' /> : null}
                            삭제
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}
