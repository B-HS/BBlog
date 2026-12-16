'use client'

import { FileClock, FileX, PenLine } from 'lucide-react'
import type { FC } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { EditorDiscardDraftDialog } from '@features/editor/editor-discard-draft-dialog.client'
import { EditorNotice } from '@features/editor/editor-notice'
import { useEditorSession } from '@features/editor/use-editor-session'

export const EditorStaleAlert: FC = () => {
    const { isDraftStale, saved, operation, keepStaleDraft } = useEditorSession()

    if (!isDraftStale || !saved.hasDraft) return null

    return (
        <EditorNotice
            slot='editor-stale-alert'
            variant='warning'
            icon={<FileClock aria-hidden='true' className='text-warning' />}
            title='작업본을 만든 뒤 공개본이 바뀌었습니다'
            description='공개된 글의 내용이나 설정(공지 · 숨김 · 댓글)이 이 작업본보다 나중에 바뀌었습니다. 작업본을 계속 쓰면 변경 발행 때 그 변경을 덮어씁니다.'
            actions={
                <>
                    <Button type='button' variant='outline' size='sm' disabled={operation !== null} onClick={keepStaleDraft}>
                        <PenLine aria-hidden='true' />
                        작업본 계속 쓰기
                    </Button>
                    <EditorDiscardDraftDialog
                        trigger={
                            <Button type='button' variant='ghost' size='sm' disabled={operation !== null}>
                                <FileX aria-hidden='true' />
                                작업본 버리기
                            </Button>
                        }
                    />
                </>
            }
        />
    )
}
