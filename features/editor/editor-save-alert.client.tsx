'use client'

import { RotateCw, TriangleAlert, X } from 'lucide-react'
import type { FC } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { Spinner } from '@sharpening/shadcn/components/spinner'
import type { EditorOperation } from '@features/editor/editor.type'
import { EDITOR_ERROR_MESSAGE } from '@features/editor/editor-error-message.constant'
import { EditorNotice } from '@features/editor/editor-notice'
import { useEditorSession } from '@features/editor/use-editor-session'

const SAVE_FAILED_TITLE = '저장하지 못했습니다'
const FAILED_TITLE_BY_INTENT: Partial<Record<EditorOperation, string>> = {
    discard: '작업본을 버리지 못했습니다',
    reload: '최신 내용을 불러오지 못했습니다',
}
const RELOAD_FAILED_DESCRIPTION =
    '작업본은 버렸지만 공개된 내용을 불러오지 못했습니다. 편집기에 남은 내용은 버린 작업본이라 자동 저장을 멈췄습니다. 최신 내용을 불러온 뒤 이어서 써 주세요.'

export const EditorSaveAlert: FC = () => {
    const { problem, operation, retryProblem, dismissProblem } = useEditorSession()

    if (problem?.kind !== 'error' || !problem.isExplicit) return null

    const isReload = problem.intent === 'reload'

    return (
        <EditorNotice
            slot='editor-save-alert'
            variant='destructive'
            icon={<TriangleAlert aria-hidden='true' className='text-destructive' />}
            title={FAILED_TITLE_BY_INTENT[problem.intent] ?? SAVE_FAILED_TITLE}
            description={isReload ? RELOAD_FAILED_DESCRIPTION : EDITOR_ERROR_MESSAGE[problem.code]}
            actions={
                <>
                    <Button type='button' variant='outline' size='sm' disabled={operation !== null} onClick={retryProblem}>
                        {operation ? <Spinner aria-hidden='true' className='size-3.5' /> : <RotateCw aria-hidden='true' />}
                        {isReload ? '최신 내용 불러오기' : '다시 시도'}
                    </Button>
                    {!isReload && (
                        <Button type='button' variant='ghost' size='sm' onClick={dismissProblem}>
                            <X aria-hidden='true' />
                            닫기
                        </Button>
                    )}
                </>
            }
        />
    )
}
