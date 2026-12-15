'use client'

import type { FC, ReactNode } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { Spinner } from '@sharpening/shadcn/components/spinner'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { SaveIntent } from '@features/editor/editor.type'
import { useEditorSession } from '@features/editor/use-editor-session'

type EditorSaveButtonProps = {
    intent: SaveIntent
    label: string
    mobileLabel?: string
    icon: ReactNode
    variant: 'outline' | 'signal'
    isLabelHiddenOnMobile?: boolean
}

export const EditorSaveButton: FC<EditorSaveButtonProps> = ({ intent, label, mobileLabel, icon, variant, isLabelHiddenOnMobile = false }) => {
    const { savingIntent, requestSave } = useEditorSession()

    const isSavingThis = savingIntent === intent
    const isSavingOther = savingIntent !== null && !isSavingThis

    return (
        <Button
            type='button'
            variant={variant}
            size='bar-sm'
            data-slot={`editor-save-${intent}`}
            aria-busy={isSavingThis}
            aria-disabled={isSavingThis}
            disabled={isSavingOther}
            onClick={() => requestSave(intent)}
            className={cn('border-s border-border px-3.5', isSavingThis && 'cursor-progress')}>
            {isSavingThis ? <Spinner aria-hidden='true' className='size-3.5 text-current' /> : icon}
            {mobileLabel ? (
                <>
                    <span aria-hidden='true' className='sm:hidden'>
                        {mobileLabel}
                    </span>
                    <span className='max-sm:sr-only'>{label}</span>
                </>
            ) : (
                <span className={cn(isLabelHiddenOnMobile && 'max-sm:sr-only')}>{label}</span>
            )}
        </Button>
    )
}
