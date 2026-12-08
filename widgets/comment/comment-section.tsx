'use client'

import { useGetCommentList } from '@entities/comment.client'
import { Alert, AlertDescription, AlertTitle } from '@sharpening/shadcn/components/alert'
import { Button } from '@sharpening/shadcn/components/button'
import { Skeleton } from '@sharpening/shadcn/components/skeleton'
import { MessageSquare } from 'lucide-react'
import { FC, useEffect, useRef, useState } from 'react'
import { CommentForm } from './comment-form'
import { CommentList } from './comment-list'

type CommentSectionProps = {
    postId: number
}

const SKELETON_ROW_IDS = ['comment-skeleton-1', 'comment-skeleton-2', 'comment-skeleton-3'] as const

export const CommentSection: FC<CommentSectionProps> = ({ postId }) => {
    const sectionRef = useRef<HTMLElement>(null)
    const [isVisible, setIsVisible] = useState(false)
    const { data: comments, isLoading, isError, refetch } = useGetCommentList(postId, isVisible)
    const isAwaiting = !isVisible || isLoading

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting && !isVisible) {
                    setIsVisible(true)
                }
            },
            { threshold: 0.1 },
        )

        if (sectionRef.current) {
            observer.observe(sectionRef.current)
        }

        return () => observer.disconnect()
    }, [isVisible])

    return (
        <section ref={sectionRef} data-slot='comment-section' aria-label='댓글' className='flex flex-col border-t border-border bg-card'>
            <div className='flex h-10 items-center justify-between border-b border-border px-4'>
                <h2 className='inline-flex items-center gap-2 text-xs leading-none font-semibold text-foreground [&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0'>
                    <MessageSquare />
                    <span>댓글</span>
                </h2>
                {Array.isArray(comments) && <span className='font-mono text-2xs text-muted-foreground tabular-nums'>{comments.length}</span>}
            </div>
            <CommentForm postId={postId} />
            {isAwaiting && (
                <div role='status' aria-busy='true' aria-label='댓글 불러오는 중' className='flex flex-col'>
                    {SKELETON_ROW_IDS.map((rowId) => (
                        <div key={rowId} className='flex gap-3 border-b border-border p-4 last:border-b-0'>
                            <Skeleton className='size-8 shrink-0' />
                            <div className='flex flex-1 flex-col gap-2'>
                                <Skeleton className='h-3 w-32' />
                                <Skeleton className='h-3 w-2/3' />
                            </div>
                        </div>
                    ))}
                </div>
            )}
            {!isAwaiting && isError && (
                <div className='p-4'>
                    <Alert variant='destructive'>
                        <AlertTitle>댓글을 불러오지 못했습니다</AlertTitle>
                        <AlertDescription>네트워크 상태를 확인한 뒤 다시 시도해 주세요.</AlertDescription>
                        <div className='mt-2'>
                            <Button type='button' variant='outline' size='xs' onClick={() => refetch()}>
                                다시 시도
                            </Button>
                        </div>
                    </Alert>
                </div>
            )}
            {!isAwaiting && !isError && <CommentList comments={comments ?? []} postId={postId} />}
        </section>
    )
}
