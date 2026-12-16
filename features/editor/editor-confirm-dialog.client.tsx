'use client'

import { useState, type FC, type MouseEvent, type ReactNode } from 'react'
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@sharpening/shadcn/components/alert-dialog'
import { Spinner } from '@sharpening/shadcn/components/spinner'

type EditorConfirmDialogProps = {
    trigger: ReactNode
    title: string
    description: ReactNode
    confirmLabel: string
    cancelLabel?: string
    onConfirm: () => Promise<boolean>
}

const DEFAULT_CANCEL_LABEL = '닫기'

export const EditorConfirmDialog: FC<EditorConfirmDialogProps> = ({
    trigger,
    title,
    description,
    confirmLabel,
    cancelLabel = DEFAULT_CANCEL_LABEL,
    onConfirm,
}) => {
    const [isOpen, setIsOpen] = useState(false)
    const [isConfirming, setIsConfirming] = useState(false)

    const handleConfirm = async (event: MouseEvent<HTMLButtonElement>) => {
        event.preventDefault()
        setIsConfirming(true)
        const isDone = await onConfirm()
        setIsConfirming(false)
        if (isDone) setIsOpen(false)
    }

    return (
        <AlertDialog open={isOpen} onOpenChange={(nextIsOpen) => !isConfirming && setIsOpen(nextIsOpen)}>
            <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>{title}</AlertDialogTitle>
                    <AlertDialogDescription>{description}</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={isConfirming}>{cancelLabel}</AlertDialogCancel>
                    <AlertDialogAction disabled={isConfirming} onClick={handleConfirm}>
                        {isConfirming && <Spinner aria-hidden='true' className='size-3.5 text-current' />}
                        {confirmLabel}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}
