'use client'

import { EyeOff } from 'lucide-react'
import type { FC } from 'react'
import { Controller, useFormContext } from 'react-hook-form'
import { Button } from '@sharpening/shadcn/components/button'
import { Label } from '@sharpening/shadcn/components/label'
import { Spinner } from '@sharpening/shadcn/components/spinner'
import { Switch } from '@sharpening/shadcn/components/switch'
import type { EditorFormValues } from '@features/editor/editor-form.schema'
import { useEditorSession } from '@features/editor/use-editor-session'

const FLAG_FIELDS = [
    { name: 'isNotice', label: '공지로 고정', description: '홈 공지 구역과 목록 카드에 NOTICE 표식이 붙습니다.' },
    { name: 'isHide', label: '목록에서 숨김', description: '목록과 검색에서 빠지고 관리자만 열 수 있습니다.' },
    { name: 'isComment', label: '댓글 허용', description: '끄면 이미 달린 댓글은 보이고 새 댓글은 받지 않습니다.' },
] as const

export const EditorVisibilityFields: FC = () => {
    const { control } = useFormContext<EditorFormValues>()
    const { savedPost, savingIntent, requestSave } = useEditorSession()

    return (
        <>
            <ul className='flex flex-col'>
                {FLAG_FIELDS.map((flag) => (
                    <li key={flag.name} className='flex items-start justify-between gap-4 border-b border-border px-3.5 py-3 last:border-b-0'>
                        <div className='flex min-w-0 flex-col gap-1.5'>
                            <Label htmlFor={`editor-flag-${flag.name}`}>{flag.label}</Label>
                            <p id={`editor-flag-${flag.name}-description`} className='text-2xs leading-relaxed text-muted-foreground'>
                                {flag.description}
                            </p>
                        </div>
                        <Controller
                            control={control}
                            name={flag.name}
                            render={({ field }) => (
                                <Switch
                                    ref={field.ref}
                                    id={`editor-flag-${flag.name}`}
                                    data-slot={`editor-flag-${flag.name}`}
                                    aria-describedby={`editor-flag-${flag.name}-description`}
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                    onBlur={field.onBlur}
                                />
                            )}
                        />
                    </li>
                ))}
            </ul>
            {savedPost.status === 'published' && (
                <div className='flex flex-col items-start gap-2.5 border-t border-border p-3.5'>
                    <p className='text-2xs leading-relaxed text-muted-foreground'>
                        공개를 멈추고 초안으로 돌립니다. 다시 발행할 때까지 독자에게 보이지 않습니다.
                    </p>
                    <Button
                        type='button'
                        variant='outline'
                        size='sm'
                        data-slot='editor-unpublish'
                        disabled={savingIntent !== null}
                        onClick={() => requestSave('unpublish')}>
                        {savingIntent === 'unpublish' ? <Spinner aria-hidden='true' className='size-3.5' /> : <EyeOff aria-hidden='true' />}
                        비공개로 전환
                    </Button>
                </div>
            )}
        </>
    )
}
