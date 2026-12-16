'use client'

import { CalendarX, EyeOff, FileX } from 'lucide-react'
import type { FC } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { EditorConfirmDialog } from '@features/editor/editor-confirm-dialog.client'
import { EditorDiscardDraftDialog } from '@features/editor/editor-discard-draft-dialog.client'
import { useEditorSession } from '@features/editor/use-editor-session'

const BLOCK_CLASS_NAME = 'flex flex-col items-start gap-2.5 border-t border-border p-3.5'
const DESCRIPTION_CLASS_NAME = 'text-2xs leading-relaxed text-muted-foreground'

export const EditorPublishActions: FC = () => {
    const { saved, operation, requestUnpublish } = useEditorSession()
    const isLocked = operation !== null

    if (saved.status === 'scheduled') {
        return (
            <div data-slot='editor-publish-actions' className={BLOCK_CLASS_NAME}>
                <p className={DESCRIPTION_CLASS_NAME}>예약을 취소하면 초안으로 돌아가고, 지금 편집기의 내용이 초안으로 저장됩니다.</p>
                <EditorConfirmDialog
                    trigger={
                        <Button type='button' variant='outline' size='sm' data-slot='editor-cancel-schedule' disabled={isLocked}>
                            <CalendarX aria-hidden='true' />
                            예약 취소
                        </Button>
                    }
                    title='예약 취소'
                    description='예약을 취소하고 초안으로 돌립니다. 지금 편집기의 내용이 초안으로 저장되고, 다시 발행할 때까지 독자에게 보이지 않습니다. 예약 시각이 이미 지났다면 독자에게 공개된 글을 내리게 됩니다.'
                    confirmLabel='예약 취소'
                    onConfirm={requestUnpublish}
                />
            </div>
        )
    }

    if (saved.status !== 'published') return null

    return (
        <div data-slot='editor-publish-actions' className={BLOCK_CLASS_NAME}>
            <p className={DESCRIPTION_CLASS_NAME}>
                공개를 멈추고 초안으로 돌립니다. 다시 발행할 때까지 독자에게 보이지 않습니다.
                {saved.hasDraft && ' 작업본을 버리면 공개된 내용으로 편집기를 다시 채웁니다.'}
            </p>
            <div className='flex flex-wrap gap-2'>
                <EditorConfirmDialog
                    trigger={
                        <Button type='button' variant='outline' size='sm' data-slot='editor-unpublish' disabled={isLocked}>
                            <EyeOff aria-hidden='true' />
                            발행 취소
                        </Button>
                    }
                    title='발행 취소'
                    description='공개를 멈추고 초안으로 돌립니다. 지금 편집기의 내용이 초안으로 저장되고, 처음 공개한 시각은 남습니다.'
                    confirmLabel='발행 취소'
                    onConfirm={requestUnpublish}
                />
                {saved.hasDraft && (
                    <EditorDiscardDraftDialog
                        trigger={
                            <Button type='button' variant='outline' size='sm' data-slot='editor-discard-draft' disabled={isLocked}>
                                <FileX aria-hidden='true' />
                                작업본 버리기
                            </Button>
                        }
                    />
                )}
            </div>
        </div>
    )
}
