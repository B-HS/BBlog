'use client'

import { useQuery, useQueryClient } from '@tanstack/react-query'
import { use, type FC, type ReactNode } from 'react'
import { toast } from 'sonner'
import type { z } from 'zod'
import { Empty } from '@sharpening/shadcn/components/empty'
import { cn } from '@sharpening/shadcn/lib/cn'
import {
    adminDeleteCommentAction,
    adminHideCommentAction,
    createCommentAction,
    deleteCommentAction,
    updateCommentAction,
} from '@entities/comment.action'
import { viewerCommentsQueryOptions } from '@entities/comment.client'
import type { CommentRecord } from '@entities/comment.schema'
import { CommentClosedNotice } from '@features/comment/comment-closed-notice'
import { CommentComposerPlaceholder } from '@features/comment/comment-composer-placeholder'
import { CommentCountContext } from '@features/comment/comment-count-context.client'
import { CommentForm } from '@features/comment/comment-form.client'
import type { commentFormSchema } from '@features/comment/comment-form-schema'
import { CommentItem } from '@features/comment/comment-item.client'
import { CommentSignInPrompt } from '@features/comment/comment-sign-in-prompt.client'
import {
    COMMENT_COMPOSER_MIN_HEIGHT_CLASS_NAME,
    COMMENT_ERROR_FALLBACK,
    COMMENT_ERROR_MESSAGE,
    COMMENT_SECTION_ID,
    COMMENT_TITLE_ID,
    COMMENT_TOAST,
} from '@features/comment/comment.constant'
import { POST_PATH } from '@features/post-detail/post-detail.constant'
import { useViewer } from '@features/state/use-viewer.client'
import type { ApiFailureCode } from '@lib/api/api-response.schema'
import { runServerAction } from '@lib/api/run-server-action'
import { LineClipFrame } from '@lib/layout/line-clip-frame'
import { QUERY_KEY } from '@lib/query/query-key'

type CommentFormValues = z.infer<typeof commentFormSchema>

type CommentThreadProps = {
    sectionBar: ReactNode
    postId: number
    serverComments: readonly CommentRecord[]
    isClosed: boolean
    className?: string
}

const toErrorMessage = (code: ApiFailureCode) => COMMENT_ERROR_MESSAGE[code] ?? COMMENT_ERROR_FALLBACK

export const CommentThread: FC<CommentThreadProps> = ({ sectionBar, postId, serverComments, isClosed, className }) => {
    const viewer = useViewer()
    const commentCount = use(CommentCountContext)
    const queryClient = useQueryClient()
    const isSignedIn = viewer.status === 'user' || viewer.status === 'admin'
    const { data: viewerComments } = useQuery({ ...viewerCommentsQueryOptions(postId), enabled: isSignedIn })
    const visibleViewerComments = isSignedIn ? viewerComments : undefined
    const comments = visibleViewerComments ?? serverComments
    const commentViewer = viewer.user && visibleViewerComments ? { id: viewer.user.id, isAdmin: viewer.status === 'admin' } : null

    const refreshViewerComments = () => queryClient.invalidateQueries({ queryKey: QUERY_KEY.VIEWER.COMMENTS(postId) })

    const handleCreate = async (values: CommentFormValues) => {
        const result = await runServerAction(() => createCommentAction({ postId, comment: values.comment, isHide: values.isHide }))
        if (!result.ok) {
            toast.error(toErrorMessage(result.code))
            return false
        }

        await refreshViewerComments()
        commentCount.changeCount(1)
        toast.success(COMMENT_TOAST.CREATED)
        return true
    }

    const handleUpdate = async (commentId: number, values: CommentFormValues) => {
        const result = await runServerAction(() => updateCommentAction(commentId, postId, values))
        if (!result.ok) {
            toast.error(toErrorMessage(result.code))
            return false
        }

        await refreshViewerComments()
        toast.success(COMMENT_TOAST.UPDATED)
        return true
    }

    const handleMakeSecret = async (commentId: number) => {
        const result = await runServerAction(() => adminHideCommentAction(commentId, postId, true))
        if (!result.ok) {
            toast.error(toErrorMessage(result.code))
            return
        }

        await refreshViewerComments()
        toast.success(COMMENT_TOAST.UPDATED)
    }

    const handleDelete = async (commentId: number, isMine: boolean) => {
        const result = isMine
            ? await runServerAction(() => deleteCommentAction(commentId, postId))
            : await runServerAction(() => adminDeleteCommentAction(commentId, postId))
        if (!result.ok) {
            toast.error(toErrorMessage(result.code))
            return false
        }

        await refreshViewerComments()
        commentCount.changeCount(-1)
        toast.success(COMMENT_TOAST.DELETED)
        return true
    }

    const composer = () => {
        if (isClosed) return <CommentClosedNotice />
        if (viewer.status === 'pending') return <CommentComposerPlaceholder />
        if (viewer.status === 'guest') return <CommentSignInPrompt callbackPath={`${POST_PATH.DETAIL(postId)}#${COMMENT_SECTION_ID}`} />

        return (
            <CommentForm
                idPrefix='comment-create'
                submitLabel='등록'
                onSubmit={handleCreate}
                className={cn('p-4', COMMENT_COMPOSER_MIN_HEIGHT_CLASS_NAME)}
            />
        )
    }

    return (
        <section
            id={COMMENT_SECTION_ID}
            aria-labelledby={COMMENT_TITLE_ID}
            data-slot='comment-thread'
            className={cn('flex min-w-0 flex-col bg-card', className)}>
            <CommentCountContext value={{ ...commentCount, count: comments.length }}>{sectionBar}</CommentCountContext>
            <div data-slot='comment-composer' className='min-w-0 border-b border-border'>
                {composer()}
            </div>
            <div data-slot='comment-list' className='flex min-w-0 flex-1 flex-col'>
                {comments.length === 0 ? (
                    <Empty
                        title='아직 댓글이 없습니다'
                        description={isClosed ? '댓글이 닫힌 글입니다.' : '첫 댓글을 남겨 주세요.'}
                        className='min-h-36 flex-1'
                    />
                ) : (
                    <LineClipFrame>
                        <ul aria-labelledby={COMMENT_TITLE_ID} className='-mb-px flex flex-col'>
                            {comments.map((comment) => (
                                <CommentItem
                                    key={comment.commentId}
                                    comment={comment}
                                    viewer={commentViewer}
                                    onUpdate={handleUpdate}
                                    onMakeSecret={handleMakeSecret}
                                    onDelete={handleDelete}
                                />
                            ))}
                        </ul>
                    </LineClipFrame>
                )}
            </div>
        </section>
    )
}
