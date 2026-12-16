'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { TriangleAlert } from 'lucide-react'
import { use, useState, type FC, type ReactNode } from 'react'
import { toast } from 'sonner'
import type { z } from 'zod'
import { Alert, AlertDescription, AlertTitle } from '@sharpening/shadcn/components/alert'
import { Empty } from '@sharpening/shadcn/components/empty'
import { cn } from '@sharpening/shadcn/lib/cn'
import { CommentClosedNotice } from '@features/comment/comment-closed-notice'
import { CommentCountContext } from '@features/comment/comment-count-context.client'
import { CommentForm } from '@features/comment/comment-form.client'
import type { commentFormSchema } from '@features/comment/comment-form-schema'
import { CommentItem } from '@features/comment/comment-item.client'
import { CommentListSkeleton } from '@features/comment/comment-list-skeleton'
import { CommentSignInPrompt } from '@features/comment/comment-sign-in-prompt'
import { COMMENT_MOCK_LATENCY_MS, COMMENT_SECTION_ID, COMMENT_TITLE_ID, COMMENT_TOAST } from '@features/comment/comment.constant'
import type { CommentView, CommentViewer } from '@features/comment/comment-view.type'
import { RetryButton } from '@features/state/retry-button.client'
import { formatDateTime } from '@lib/format/date'
import { MOCK_TODAY } from '@lib/constants'
import { LineClipFrame } from '@lib/layout/line-clip-frame'
import { MOCK_QUERY_KEY, type MockState } from '@lib/mock/variant.constant'

type CommentFormValues = z.infer<typeof commentFormSchema>

type CommentThreadProps = {
    sectionBar: ReactNode
    initialComments: readonly CommentView[]
    viewer: CommentViewer | null
    isClosed: boolean
    blockState: MockState
    signInHref: string
    className?: string
}

const ISO_TIME_START = 11
const ISO_TIME_END = 19
const KST_OFFSET_MS = 9 * 60 * 60 * 1000
const KST_SUFFIX = '+09:00'

const waitForMockLatency = () => new Promise((resolve) => setTimeout(resolve, COMMENT_MOCK_LATENCY_MS))

export const CommentThread: FC<CommentThreadProps> = ({ sectionBar, initialComments, viewer, isClosed, blockState, signInHref, className }) => {
    const [comments, setComments] = useState(initialComments)

    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const commentCount = use(CommentCountContext)

    const isLoading = blockState === 'loading'
    const isError = blockState === 'error'
    const isListReady = !isLoading && !isError

    const handleCreate = async (values: CommentFormValues) => {
        if (!viewer) return

        await waitForMockLatency()
        const kstClock = new Date(Date.now() + KST_OFFSET_MS).toISOString().slice(ISO_TIME_START, ISO_TIME_END)
        const createdAt = new Date(`${MOCK_TODAY}T${kstClock}${KST_SUFFIX}`).toISOString()
        const nextId = comments.reduce((maxId, item) => Math.max(maxId, item.commentId), 0) + 1
        const created = {
            commentId: nextId,
            userId: viewer.id,
            userName: viewer.name,
            userImage: viewer.image,
            comment: values.comment,
            isHide: values.isHide,
            createdAt,
            dateTimeLabel: formatDateTime(createdAt),
            isEdited: false,
        }
        setComments((previous) => [created, ...previous])
        commentCount.changeCount(1)
        toast.success(COMMENT_TOAST.CREATED)
    }

    const handleUpdate = async (commentId: number, values: CommentFormValues) => {
        await waitForMockLatency()
        setComments((previous) => previous.map((item) => (item.commentId === commentId ? { ...item, ...values, isEdited: true } : item)))
        toast.success(COMMENT_TOAST.UPDATED)
    }

    const handleMakeSecret = async (commentId: number) => {
        await waitForMockLatency()
        setComments((previous) => previous.map((item) => (item.commentId === commentId ? { ...item, isHide: true } : item)))
        toast.success(COMMENT_TOAST.UPDATED)
    }

    const handleDelete = async (commentId: number) => {
        await waitForMockLatency()
        setComments((previous) => previous.filter((item) => item.commentId !== commentId))
        commentCount.changeCount(-1)
        toast.success(COMMENT_TOAST.DELETED)
    }

    const handleRetry = () => {
        const query = new URLSearchParams(searchParams.toString())
        query.delete(MOCK_QUERY_KEY.BLOCK)
        router.replace(`${pathname}${query.size > 0 ? `?${query}` : ''}#${COMMENT_SECTION_ID}`)
    }

    const composer = () => {
        if (isClosed) return <CommentClosedNotice />
        if (!viewer) return <CommentSignInPrompt signInHref={signInHref} />

        return <CommentForm idPrefix='comment-create' submitLabel='등록' onSubmit={handleCreate} className='p-4' />
    }

    const list = () => {
        if (isLoading) return <CommentListSkeleton />
        if (isError) {
            return (
                <div className='p-4'>
                    <Alert variant='destructive' className='gap-1.5'>
                        <AlertTitle>
                            <TriangleAlert aria-hidden='true' className='text-destructive' />
                            댓글을 불러오지 못했습니다
                        </AlertTitle>
                        <AlertDescription>잠시 뒤 다시 시도해 주세요. 쓰던 댓글은 그대로 남아 있습니다.</AlertDescription>
                        <div className='mt-2'>
                            <RetryButton onRetry={handleRetry} />
                        </div>
                    </Alert>
                </div>
            )
        }
        if (comments.length === 0) {
            return (
                <Empty
                    title='아직 댓글이 없습니다'
                    description={isClosed ? '댓글이 닫힌 글입니다.' : '첫 댓글을 남겨 주세요.'}
                    className='min-h-36 flex-1'
                />
            )
        }

        return (
            <LineClipFrame>
                <ul aria-labelledby={COMMENT_TITLE_ID} className='-mb-px flex flex-col'>
                    {comments.map((comment) => (
                        <CommentItem
                            key={comment.commentId}
                            comment={comment}
                            viewer={viewer}
                            onUpdate={handleUpdate}
                            onMakeSecret={handleMakeSecret}
                            onDelete={handleDelete}
                        />
                    ))}
                </ul>
            </LineClipFrame>
        )
    }

    return (
        <section
            id={COMMENT_SECTION_ID}
            aria-labelledby={COMMENT_TITLE_ID}
            aria-busy={isLoading}
            data-slot='comment-thread'
            className={cn('flex min-w-0 flex-col bg-card', className)}>
            <CommentCountContext value={{ ...commentCount, count: isListReady ? comments.length : undefined, isCounting: isLoading }}>
                {sectionBar}
            </CommentCountContext>
            <div data-slot='comment-composer' className='min-w-0 border-b border-border'>
                {composer()}
            </div>
            <div data-slot='comment-list' className='flex min-w-0 flex-1 flex-col'>
                {list()}
            </div>
        </section>
    )
}
