'use client'

import { RotateCw, TriangleAlert, X } from 'lucide-react'
import type { FC } from 'react'
import { Alert, AlertDescription } from '@sharpening/shadcn/components/alert'
import { Button } from '@sharpening/shadcn/components/button'
import { Spinner } from '@sharpening/shadcn/components/spinner'
import { useEditorSession } from '@features/editor/use-editor-session'

export const EditorSaveAlert: FC = () => {
    const { failedIntent, savingIntent, requestSave, dismissSaveError } = useEditorSession()

    if (!failedIntent) return null

    return (
        <div data-slot='editor-save-alert' className='shrink-0 border-b border-border bg-background p-3 sm:px-3.5'>
            <Alert variant='destructive' className='gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4'>
                <div className='flex min-w-0 flex-col gap-1.5'>
                    <p className='flex items-center gap-1.5 text-xs leading-none font-semibold text-foreground [&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0'>
                        <TriangleAlert aria-hidden='true' className='text-destructive' />
                        저장하지 못했습니다
                    </p>
                    <AlertDescription>서버가 응답하지 않았습니다. 입력한 내용은 그대로 남아 있으니 다시 시도해 주세요.</AlertDescription>
                </div>
                <div className='flex shrink-0 flex-col gap-2 sm:flex-row'>
                    <Button type='button' variant='outline' size='sm' disabled={savingIntent !== null} onClick={() => requestSave(failedIntent)}>
                        {savingIntent ? <Spinner aria-hidden='true' className='size-3.5' /> : <RotateCw aria-hidden='true' />}
                        다시 시도
                    </Button>
                    <Button type='button' variant='ghost' size='sm' onClick={dismissSaveError}>
                        <X aria-hidden='true' />
                        닫기
                    </Button>
                </div>
            </Alert>
        </div>
    )
}
