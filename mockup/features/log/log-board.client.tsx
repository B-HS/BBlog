'use client'

import { MessageSquareText } from 'lucide-react'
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
import { Empty } from '@sharpening/shadcn/components/empty'
import { ImageLightbox, type LightboxImageItem } from '@sharpening/shadcn/components/image-lightbox'
import type { MockState } from '@lib/mock/variant.constant'
import { LogComposer } from '@features/log/log-composer.client'
import type { LogEntry } from '@features/log/log-entry.type'
import { LogEntryRow } from '@features/log/log-entry-row.client'
import { LogFeedEnd, type LogFeedEndStatus } from '@features/log/log-feed-end.client'
import { LOG_MOCK_LATENCY_MS, LOG_MOCK_PUBLISHED_AT, LOG_MOCK_PUBLISHED_AT_LABEL, LOG_TOAST } from '@features/log/log-feed.constant'
import { LogTotalContext } from '@features/log/log-total-context.client'

type LogBoardProps = {
    firstPage: LogEntry[]
    laterPages: LogEntry[][]
    block: MockState
    canWrite: boolean
    canDelete: boolean
    authorName: string
    avatarSrc: string
    firstEntryLabel: string
}

const toInitialStatus = (block: MockState): LogFeedEndStatus => {
    if (block === 'loading') {
        return 'loading'
    }

    return block === 'error' ? 'error' : 'idle'
}

export const LogBoard: FC<LogBoardProps> = ({ firstPage, laterPages, block, canWrite, canDelete, authorName, avatarSrc, firstEntryLabel }) => {
    const initialPageCount = block === 'empty' ? laterPages.length + 1 : 1

    const [entries, setEntries] = useState<LogEntry[]>([firstPage, ...laterPages.slice(0, initialPageCount - 1)].flat())
    const [loadedPageCount, setLoadedPageCount] = useState(initialPageCount)
    const [status, setStatus] = useState<LogFeedEndStatus>(toInitialStatus(block))
    const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)
    const [lightbox, setLightbox] = useState<{ isOpen: boolean; images: LightboxImageItem[]; initialIndex: number }>({
        isOpen: false,
        images: [],
        initialIndex: 0,
    })

    const { total, changeTotal } = use(LogTotalContext)
    const hasMore = loadedPageCount < laterPages.length + 1

    const handleLoadMore = () => {
        if (status === 'loading' || !hasMore) {
            return
        }

        const nextPage = laterPages[loadedPageCount - 1] ?? []
        setStatus('loading')
        setTimeout(() => {
            setEntries((previous) => [...previous, ...nextPage])
            setLoadedPageCount((previous) => previous + 1)
            setStatus('idle')
        }, LOG_MOCK_LATENCY_MS)
    }

    const handlePublish = ({ body, images }: { body: string; images: LogEntry['images'] }) => {
        const published: LogEntry = {
            id: `published-${entries.length}-${total}`,
            authorName,
            createdAt: LOG_MOCK_PUBLISHED_AT,
            createdAtLabel: LOG_MOCK_PUBLISHED_AT_LABEL,
            body,
            images,
        }
        setEntries((previous) => [published, ...previous])
        changeTotal(1)
    }

    const handleConfirmDelete = () => {
        if (pendingDeleteId === null) {
            return
        }

        setEntries((previous) => previous.filter((entry) => entry.id !== pendingDeleteId))
        changeTotal(-1)
        setPendingDeleteId(null)
        toast.success(LOG_TOAST.DELETED)
    }

    const handleOpenImage = (entry: LogEntry, index: number) =>
        setLightbox({
            isOpen: true,
            images: entry.images.map((image, imageIndex) => ({ id: image.id, url: image.url, alt: `첨부 이미지 ${imageIndex + 1}` })),
            initialIndex: index,
        })

    return (
        <div data-slot='log-board' className='flex min-w-0 flex-1 flex-col'>
            {canWrite ? <LogComposer authorName={authorName} avatarSrc={avatarSrc} onPublish={handlePublish} /> : null}
            {entries.length === 0 ? (
                <Empty
                    icon={<MessageSquareText aria-hidden='true' className='size-6' />}
                    title='아직 로그가 없습니다'
                    description={canWrite ? '위 입력창에서 첫 로그를 남겨 보세요.' : '로그가 올라오면 이곳에 시간순으로 쌓입니다.'}
                    className='min-h-72 flex-1'
                />
            ) : (
                <>
                    <ul aria-label='로그 목록' className='flex flex-1 flex-col bg-card'>
                        {entries.map((entry) => (
                            <LogEntryRow
                                key={entry.id}
                                entry={entry}
                                avatarSrc={avatarSrc}
                                canDelete={canDelete}
                                onRequestDelete={setPendingDeleteId}
                                onOpenImage={handleOpenImage}
                            />
                        ))}
                    </ul>
                    <LogFeedEnd
                        status={status}
                        hasMore={hasMore}
                        loadedCount={entries.length}
                        totalCount={total}
                        firstEntryLabel={firstEntryLabel}
                        onLoadMore={handleLoadMore}
                        onRetry={handleLoadMore}
                    />
                </>
            )}
            <ImageLightbox
                images={lightbox.images}
                initialIndex={lightbox.initialIndex}
                isOpen={lightbox.isOpen}
                onOpenChange={(isOpen) => setLightbox((previous) => ({ ...previous, isOpen }))}
            />
            <AlertDialog open={pendingDeleteId !== null} onOpenChange={(isOpen) => !isOpen && setPendingDeleteId(null)}>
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
        </div>
    )
}
