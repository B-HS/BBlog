'use client'

import { RotateCw, TriangleAlert, X } from 'lucide-react'
import type { FC } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { Spinner } from '@sharpening/shadcn/components/spinner'
import { EDITOR_ERROR_MESSAGE } from '@features/editor/editor-error-message.constant'
import { EditorNotice } from '@features/editor/editor-notice'
import { useEditorSession } from '@features/editor/use-editor-session'

const DISCARD_FAILED_TITLE = '작업본을 버리지 못했습니다'
const SAVE_FAILED_TITLE = '저장하지 못했습니다'

export const EditorSaveAlert: FC = () => {
    const { problem, operation, retryProblem, dismissProblem } = useEditorSession()

    if (problem?.kind !== 'error' || !problem.isExplicit) return null

    return (
        <EditorNotice
            slot='editor-save-alert'
            variant='destructive'
            icon={<TriangleAlert aria-hidden='true' className='text-destructive' />}
            title={problem.intent === 'discard' ? DISCARD_FAILED_TITLE : SAVE_FAILED_TITLE}
            description={EDITOR_ERROR_MESSAGE[problem.code]}
            actions={
                <>
                    <Button type='button' variant='outline' size='sm' disabled={operation !== null} onClick={retryProblem}>
                        {operation ? <Spinner aria-hidden='true' className='size-3.5' /> : <RotateCw aria-hidden='true' />}
                        다시 시도
                    </Button>
                    <Button type='button' variant='ghost' size='sm' onClick={dismissProblem}>
                        <X aria-hidden='true' />
                        닫기
                    </Button>
                </>
            }
        />
    )
}
