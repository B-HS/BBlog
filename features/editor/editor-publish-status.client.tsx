'use client'

import type { FC } from 'react'
import { Badge } from '@sharpening/shadcn/components/badge'
import { formatDateTime, formatKstIso } from '@lib/format/date'
import { KST_LABEL } from '@features/editor/editor.constant'
import { useEditorSession } from '@features/editor/use-editor-session'

const TIME_CLASS_NAME = 'font-mono text-foreground tabular-nums'

export const EditorPublishStatus: FC = () => {
    const { saved, lastSavedAt } = useEditorSession()
    const { status, publishedAt, hasDraft, draftSavedAt } = saved
    const draftSavedTime = lastSavedAt ?? draftSavedAt

    if (status === 'published') {
        return (
            <div data-slot='editor-publish-status' data-status={status} className='flex flex-col gap-1.5'>
                <p className='text-2xs leading-relaxed text-muted-foreground'>
                    <Badge variant='success' className='me-1.5 align-middle'>
                        공개
                    </Badge>
                    {publishedAt && (
                        <>
                            <time dateTime={formatKstIso(publishedAt)} className={TIME_CLASS_NAME}>
                                {formatDateTime(publishedAt)}
                            </time>{' '}
                            {KST_LABEL} 에 공개된 글입니다.{' '}
                        </>
                    )}
                    여기서 고친 내용은 작업본에만 저장되고, 변경 발행을 누르기 전까지 공개된 글은 바뀌지 않습니다.
                </p>
                {hasDraft && draftSavedTime && (
                    <p data-slot='editor-draft-saved' className='text-2xs leading-relaxed text-muted-foreground'>
                        작업본 저장됨{' '}
                        <time dateTime={formatKstIso(draftSavedTime)} className={TIME_CLASS_NAME}>
                            {formatDateTime(draftSavedTime)}
                        </time>
                    </p>
                )}
            </div>
        )
    }

    if (status === 'scheduled' && publishedAt) {
        return (
            <p data-slot='editor-publish-status' data-status={status} className='text-2xs leading-relaxed text-muted-foreground'>
                <Badge variant='signal' className='me-1.5 align-middle'>
                    예약
                </Badge>
                <time dateTime={formatKstIso(publishedAt)} className={TIME_CLASS_NAME}>
                    {formatDateTime(publishedAt)}
                </time>{' '}
                {KST_LABEL} 에 공개됩니다. 그때까지는 독자와 검색 엔진에 보이지 않고, 고친 내용은 이 글에 바로 저장됩니다.
            </p>
        )
    }

    if (status === 'draft') {
        return (
            <p data-slot='editor-publish-status' data-status={status} className='text-2xs leading-relaxed text-muted-foreground'>
                <Badge variant='warning' className='me-1.5 align-middle'>
                    초안
                </Badge>
                {publishedAt
                    ? '발행을 취소한 글입니다. 다시 발행하면 처음 공개한 시각을 그대로 씁니다.'
                    : '발행하기 전까지 독자에게 보이지 않습니다.'}{' '}
                즉시 발행하거나 시각을 정해 예약할 수 있습니다.
            </p>
        )
    }

    return (
        <p data-slot='editor-publish-status' data-status={status} className='text-2xs leading-relaxed text-muted-foreground'>
            제목이나 본문을 쓰면 초안으로 자동 저장됩니다. 즉시 발행하거나 시각을 정해 예약할 수 있습니다.
        </p>
    )
}
