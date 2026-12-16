'use client'

import Link from 'next/link'
import { CalendarClock, Eye, FileCheck2, Save, Send } from 'lucide-react'
import type { FC } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { EDITOR_PATH } from '@features/editor/editor.constant'
import { EditorSaveButton } from '@features/editor/editor-save-button.client'
import { EditorStatusBadges } from '@features/editor/editor-status-badges.client'
import { useEditorSession } from '@features/editor/use-editor-session'
import { PageBar } from '@widgets/page-bar/page-bar'

const THIRD_CELL_HIDDEN_BELOW_SM_CLASS_NAME = 'max-sm:[&_[data-slot=page-bar-end-cell][data-position=third-last]]:hidden'
const LINK_CLASS_NAME = 'text-muted-foreground hover:text-foreground'

const resolvePublishLabel = (status: 'unsaved' | 'draft' | 'scheduled', isScheduleMode: boolean) => {
    if (status === 'scheduled') return isScheduleMode ? '예약 변경' : '지금 발행'

    return isScheduleMode ? '예약 발행' : '발행'
}

export const EditorPageBar: FC = () => {
    const { saved, schedule, operation, requestPublish, requestSaveNow } = useEditorSession()
    const { postId, status, isPublicHidden } = saved

    const eyebrow = postId === null ? 'NEW POST' : `EDIT · #${postId}`
    const title = postId === null ? '새 글' : '글 수정'
    const isPublishBusy = operation === 'publish'
    const isPublishLocked = operation !== null && !isPublishBusy

    if (status === 'published') {
        return (
            <PageBar
                eyebrow={eyebrow}
                title={title}
                className={THIRD_CELL_HIDDEN_BELOW_SM_CLASS_NAME}
                endActions={[
                    <EditorSaveButton
                        key='update'
                        intent='update'
                        label='변경 발행'
                        visibleLabel='변경 발행'
                        variant='signal'
                        icon={<FileCheck2 aria-hidden='true' />}
                        isBusy={isPublishBusy}
                        isDisabled={isPublishLocked}
                        onClick={requestPublish}
                    />,
                    postId === null ? null : (
                        <Button key='view' asChild variant='ghost' size='bar-icon' className={LINK_CLASS_NAME}>
                            <Link href={isPublicHidden ? EDITOR_PATH.PREVIEW(postId) : EDITOR_PATH.ARTICLE(postId)} aria-label='글 보기'>
                                <Eye aria-hidden='true' />
                            </Link>
                        </Button>
                    ),
                ]}>
                <EditorStatusBadges />
            </PageBar>
        )
    }

    const isScheduleMode = schedule.mode === 'schedule'
    const publishLabel = resolvePublishLabel(status, isScheduleMode)

    return (
        <PageBar
            eyebrow={eyebrow}
            title={title}
            className={THIRD_CELL_HIDDEN_BELOW_SM_CLASS_NAME}
            endActions={[
                <EditorSaveButton
                    key='publish'
                    intent='publish'
                    label={publishLabel}
                    visibleLabel={publishLabel}
                    variant='signal'
                    icon={isScheduleMode ? <CalendarClock aria-hidden='true' /> : <Send aria-hidden='true' />}
                    isBusy={isPublishBusy}
                    isDisabled={isPublishLocked}
                    onClick={requestPublish}
                />,
                <EditorSaveButton
                    key='draft'
                    intent='draft'
                    label='초안 저장'
                    variant='outline'
                    icon={<Save aria-hidden='true' />}
                    isBusy={operation === 'save'}
                    isDisabled={operation !== null && operation !== 'save'}
                    onClick={requestSaveNow}
                />,
                postId === null ? null : (
                    <Button key='preview' asChild variant='ghost' size='bar-sm' className={LINK_CLASS_NAME}>
                        <Link href={EDITOR_PATH.PREVIEW(postId)} aria-label='미리보기'>
                            <Eye aria-hidden='true' />
                            <span className='hidden sm:inline'>미리보기</span>
                        </Link>
                    </Button>
                ),
            ]}>
            <EditorStatusBadges />
        </PageBar>
    )
}
