'use client'

import type { FC, ReactNode } from 'react'
import { EditorConfirmDialog } from '@features/editor/editor-confirm-dialog.client'
import { useEditorSession } from '@features/editor/use-editor-session'

type EditorDiscardDraftDialogProps = { trigger: ReactNode }

export const EditorDiscardDraftDialog: FC<EditorDiscardDraftDialogProps> = ({ trigger }) => {
    const { requestDiscardDraft } = useEditorSession()

    return (
        <EditorConfirmDialog
            trigger={trigger}
            title='작업본 버리기'
            description='저장된 작업본을 지우고 지금 공개된 내용으로 편집기를 다시 채웁니다. 버린 작업본은 되돌릴 수 없습니다.'
            confirmLabel='작업본 버리기'
            onConfirm={requestDiscardDraft}
        />
    )
}
