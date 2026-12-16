'use client'

import { ExternalLink, FileQuestion, RotateCw } from 'lucide-react'
import type { FC } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { Spinner } from '@sharpening/shadcn/components/spinner'
import { EDITOR_PATH } from '@features/editor/editor.constant'
import { EditorNotice } from '@features/editor/editor-notice'
import { useEditorSession } from '@features/editor/use-editor-session'

export const EditorUnconfirmedCreateAlert: FC = () => {
    const { problem, operation, retryUnconfirmedCreate } = useEditorSession()

    if (problem?.kind !== 'unconfirmed') return null

    return (
        <EditorNotice
            slot='editor-unconfirmed-create-alert'
            variant='destructive'
            icon={<FileQuestion aria-hidden='true' className='text-destructive' />}
            title='새 글이 저장되었는지 확인하지 못했습니다'
            description='서버 응답을 받지 못해 글이 만들어졌는지 알 수 없습니다. 같은 글이 두 번 생기지 않도록 자동 저장을 멈췄고, 입력은 이 브라우저에 백업해 두었습니다. 초안 목록(발행을 눌렀다면 공개 목록)에 이 글이 있으면 그 글을 열어 이어서 쓰고, 없으면 다시 저장해 주세요.'
            actions={
                <>
                    <Button asChild variant='outline' size='sm'>
                        <a href={EDITOR_PATH.DRAFT_LIST} target='_blank' rel='noreferrer'>
                            <ExternalLink aria-hidden='true' />
                            초안 목록 열기
                        </a>
                    </Button>
                    <Button asChild variant='outline' size='sm'>
                        <a href={EDITOR_PATH.PUBLIC_LIST} target='_blank' rel='noreferrer'>
                            <ExternalLink aria-hidden='true' />
                            공개 목록 열기
                        </a>
                    </Button>
                    <Button type='button' variant='outline' size='sm' disabled={operation !== null} onClick={retryUnconfirmedCreate}>
                        {operation === 'save' ? <Spinner aria-hidden='true' className='size-3.5' /> : <RotateCw aria-hidden='true' />}
                        다시 저장
                    </Button>
                </>
            }
        />
    )
}
