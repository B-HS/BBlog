'use client'

import { Trash2 } from 'lucide-react'
import { use, useState, type FC } from 'react'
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
import { Spinner } from '@sharpening/shadcn/components/spinner'
import { deleteMessageAction } from '@entities/message.action'
import { LogFeedContext } from '@features/log/log-feed-context.client'
import { LOG_DELETE_ERROR_FALLBACK, LOG_DELETE_ERROR_MESSAGE, LOG_TOAST } from '@features/log/log-feed.constant'
import { runServerAction } from '@lib/api/run-server-action'
import { useViewer } from '@features/state/use-viewer.client'

type LogEntryDeleteProps = {
    entryId: string
}

export const LogEntryDelete: FC<LogEntryDeleteProps> = ({ entryId }) => {
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)

    const viewer = useViewer()
    const { removeEntry } = use(LogFeedContext)

    const handleConfirmDelete = async () => {
        setIsDeleting(true)
        const result = await runServerAction(() => deleteMessageAction(entryId))
        setIsDeleting(false)

        if (!result.ok) {
            toast.error(LOG_DELETE_ERROR_MESSAGE[result.code] ?? LOG_DELETE_ERROR_FALLBACK)
            return
        }

        removeEntry(entryId)
        toast.success(LOG_TOAST.DELETED)
    }

    if (viewer.status !== 'admin') return null

    return (
        <>
            <Button
                type='button'
                variant='ghost'
                size='icon-xs'
                data-slot='log-delete'
                aria-label='메시지 삭제'
                aria-busy={isDeleting}
                disabled={isDeleting}
                onClick={() => setIsDialogOpen(true)}
                className='text-muted-foreground hover:text-foreground'>
                {isDeleting ? <Spinner label='메시지 삭제 중' className='size-3' /> : <Trash2 aria-hidden='true' />}
            </Button>
            <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>로그 삭제</AlertDialogTitle>
                        <AlertDialogDescription>정말로 이 로그를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>취소</AlertDialogCancel>
                        <AlertDialogAction data-slot='log-delete-confirm' onClick={handleConfirmDelete}>
                            삭제
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}
