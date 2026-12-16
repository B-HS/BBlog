'use client'

import { useTransition, type FC, type MouseEvent } from 'react'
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
import { Spinner } from '@sharpening/shadcn/components/spinner'

type CommentDeleteDialogProps = {
    isOpen: boolean
    targetLabel: string
    onOpenChange: (isOpen: boolean) => void
    onConfirm: () => Promise<void>
}

export const CommentDeleteDialog: FC<CommentDeleteDialogProps> = ({ isOpen, targetLabel, onOpenChange, onConfirm }) => {
    const [isPending, startTransition] = useTransition()

    const handleConfirm = (event: MouseEvent<HTMLButtonElement>) => {
        event.preventDefault()
        startTransition(onConfirm)
    }

    return (
        <AlertDialog open={isOpen} onOpenChange={(nextOpen) => !isPending && onOpenChange(nextOpen)}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>댓글 삭제</AlertDialogTitle>
                    <AlertDialogDescription>{targetLabel}을 삭제하시겠습니까? 삭제한 댓글은 되돌릴 수 없습니다.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={isPending}>취소</AlertDialogCancel>
                    <AlertDialogAction disabled={isPending} onClick={handleConfirm}>
                        {isPending ? <Spinner label='삭제 중' className='size-3.5 text-current' /> : null}
                        삭제
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}
