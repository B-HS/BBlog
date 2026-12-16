'use client'

import { FileWarning, RotateCw, Upload } from 'lucide-react'
import type { FC } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { Spinner } from '@sharpening/shadcn/components/spinner'
import { EditorNotice } from '@features/editor/editor-notice'
import { useEditorSession } from '@features/editor/use-editor-session'

export const EditorConflictAlert: FC = () => {
    const { problem, operation, reloadLatest, overwriteConflict } = useEditorSession()

    if (problem?.kind !== 'conflict') return null

    return (
        <EditorNotice
            slot='editor-conflict-alert'
            variant='destructive'
            icon={<FileWarning aria-hidden='true' className='text-destructive' />}
            title='다른 곳에서 이 글이 바뀌었습니다'
            description='다른 탭이나 기기에서 먼저 저장해 자동 저장을 멈췄습니다. 최신 내용을 불러오면 지금 입력은 이 브라우저에 백업해 두고, 내 내용으로 덮어쓰면 다른 곳에서 바꾼 내용이 사라집니다.'
            actions={
                <>
                    <Button type='button' variant='outline' size='sm' disabled={operation !== null} onClick={reloadLatest}>
                        {operation === 'reload' ? <Spinner aria-hidden='true' className='size-3.5' /> : <RotateCw aria-hidden='true' />}
                        최신 내용 불러오기
                    </Button>
                    <Button type='button' variant='destructive' size='sm' disabled={operation !== null} onClick={overwriteConflict}>
                        <Upload aria-hidden='true' />내 내용으로 덮어쓰기
                    </Button>
                </>
            }
        />
    )
}
