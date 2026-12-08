'use client'

import { useSession } from '@entities/auth.client'
import { useDeleteMessage, useInfiniteGetMessagesByUserId } from '@entities/message.client'
import { LOG_USER_ID } from '@lib/constants'
import { Alert, AlertDescription, AlertTitle } from '@sharpening/shadcn/components/alert'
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
import { Empty } from '@sharpening/shadcn/components/empty'
import { ImageLightbox } from '@sharpening/shadcn/components/image-lightbox'
import { Skeleton } from '@sharpening/shadcn/components/skeleton'
import { Spinner } from '@sharpening/shadcn/components/spinner'
import type { User } from 'better-auth'
import { useEffect, useRef, useState, type FC } from 'react'
import { LogMessageForm } from './log-message-form'
import { LogMessageItem } from './log-message-item'

const SKELETON_ROW_IDS = ['first', 'second', 'third'] as const
const THUMBNAIL_IMAGE_PATH = '/thumbnail.webp'
const FULL_IMAGE_PATH = '/pc.webp'

export const LogMessageList: FC = () => {
    const observerRef = useRef<HTMLDivElement>(null)
    const [modalState, setModalState] = useState<{ open: boolean; images: { id: string; url: string }[]; initialIndex: number }>({
        open: false,
        images: [],
        initialIndex: 0,
    })
    const [deleteDialogState, setDeleteDialogState] = useState<{ open: boolean; messageId: string | null }>({
        open: false,
        messageId: null,
    })
    const { data: session } = useSession()
    const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isPending, isError, refetch } = useInfiniteGetMessagesByUserId(LOG_USER_ID)
    const { mutate: deleteMessage } = useDeleteMessage(LOG_USER_ID)
    const user = session?.user as (User & { role?: string }) | undefined
    const isAdmin = user?.role === 'admin'
    const messages = data?.pages.map((page) => page.content).flat() ?? []

    const handleDeleteConfirm = () => {
        if (deleteDialogState.messageId) {
            deleteMessage(deleteDialogState.messageId)
            setDeleteDialogState({ open: false, messageId: null })
        }
    }

    useEffect(() => {
        if (observerRef.current) {
            const observer = new IntersectionObserver((entries) => {
                entries[0].isIntersecting && hasNextPage && !isFetchingNextPage && fetchNextPage()
            })
            observer.observe(observerRef.current)
            return () => observer.disconnect()
        }
    }, [fetchNextPage, hasNextPage, isFetchingNextPage])

    return (
        <section aria-label='로그 피드' className='flex min-w-0 flex-1 flex-col bg-card'>
            {isAdmin && <LogMessageForm />}
            {isPending && (
                <div role='status' aria-busy='true' aria-label='로그 불러오는 중' className='flex flex-col'>
                    {SKELETON_ROW_IDS.map((rowId) => (
                        <div key={rowId} className='flex flex-col gap-2.5 border-b border-border p-4'>
                            <div className='flex items-center gap-2.5'>
                                <Skeleton className='size-8 shrink-0' />
                                <div className='flex flex-col gap-1.5'>
                                    <Skeleton className='h-3 w-24' />
                                    <Skeleton className='h-2.5 w-36' />
                                </div>
                            </div>
                            <Skeleton className='h-3 w-2/3' />
                        </div>
                    ))}
                </div>
            )}
            {!isPending && !isError && messages.length === 0 && <Empty title='기록된 로그가 없습니다' className='border-b border-border' />}
            {messages.map((message) => (
                <LogMessageItem
                    key={message.id}
                    message={message}
                    canDelete={isAdmin}
                    onDeleteClick={(messageId) => setDeleteDialogState({ open: true, messageId })}
                    onImageClick={(images, initialIndex) => setModalState({ open: true, images, initialIndex })}
                />
            ))}
            {isError && (
                <div className='p-4'>
                    <Alert variant='destructive'>
                        <AlertTitle>로그를 불러오지 못했습니다</AlertTitle>
                        <AlertDescription>네트워크 상태를 확인한 뒤 다시 시도해 주세요.</AlertDescription>
                        <div className='mt-2'>
                            <Button variant='outline' size='xs' onClick={() => refetch()}>
                                다시 시도
                            </Button>
                        </div>
                    </Alert>
                </div>
            )}
            <div ref={observerRef} className='flex h-10 items-center justify-center'>
                {isFetchingNextPage && <Spinner />}
            </div>
            <ImageLightbox
                images={modalState.images.map((image) => ({ id: image.id, url: image.url.replaceAll(THUMBNAIL_IMAGE_PATH, FULL_IMAGE_PATH) }))}
                initialIndex={modalState.initialIndex}
                isOpen={modalState.open}
                onOpenChange={(isOpen) => setModalState((prev) => ({ ...prev, open: isOpen }))}
            />
            <AlertDialog open={deleteDialogState.open} onOpenChange={(open) => setDeleteDialogState((prev) => ({ ...prev, open }))}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>메시지 삭제</AlertDialogTitle>
                        <AlertDialogDescription>정말로 이 메시지를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>취소</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteConfirm}>삭제</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </section>
    )
}
