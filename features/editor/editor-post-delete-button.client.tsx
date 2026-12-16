'use client'

import { useRouter } from 'next/navigation'
import { useState, type FC, type MouseEvent } from 'react'
import { Trash2 } from 'lucide-react'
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
    AlertDialogTrigger,
} from '@sharpening/shadcn/components/alert-dialog'
import { Button } from '@sharpening/shadcn/components/button'
import { Spinner } from '@sharpening/shadcn/components/spinner'
import { deletePostAction } from '@entities/post.action'
import { EDITOR_PATH, EDITOR_TOAST } from '@features/editor/editor.constant'
import { runEditorAction } from '@features/editor/run-editor-action'
import { useEditorSession } from '@features/editor/use-editor-session'

type EditorPostDeleteButtonProps = { postId: number; commentCount: number }

export const EditorPostDeleteButton: FC<EditorPostDeleteButtonProps> = ({ postId, commentCount }) => {
    const [isOpen, setIsOpen] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)

    const router = useRouter()
    const { operation, markDeleted } = useEditorSession()

    const handleDelete = async (event: MouseEvent<HTMLButtonElement>) => {
        event.preventDefault()
        setIsDeleting(true)
        const result = await runEditorAction(() => deletePostAction(postId))

        if (!result.ok) {
            setIsDeleting(false)
            setIsOpen(false)
            toast.error(EDITOR_TOAST.DELETE_FAILED)
            return
        }

        markDeleted()
        toast.success(EDITOR_TOAST.DELETED)
        router.replace(EDITOR_PATH.ARTICLE_LIST)
    }

    return (
        <AlertDialog open={isOpen} onOpenChange={(nextIsOpen) => !isDeleting && setIsOpen(nextIsOpen)}>
            <AlertDialogTrigger asChild>
                <Button
                    type='button'
                    variant='destructive'
                    size='sm'
                    data-slot='editor-post-delete'
                    disabled={operation !== null}
                    className='self-start'>
                    <Trash2 aria-hidden='true' />글 삭제
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>글 삭제</AlertDialogTitle>
                    <AlertDialogDescription>
                        {commentCount > 0 ? (
                            <>
                                이 글과 댓글 <span className='font-mono tabular-nums'>{commentCount}</span>개가 삭제됩니다.
                            </>
                        ) : (
                            '이 글이 삭제됩니다.'
                        )}{' '}
                        삭제한 뒤에는 되돌릴 수 없습니다.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={isDeleting}>취소</AlertDialogCancel>
                    <AlertDialogAction disabled={isDeleting} onClick={handleDelete}>
                        {isDeleting && <Spinner aria-hidden='true' className='size-3.5 text-current' />}
                        삭제
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}
