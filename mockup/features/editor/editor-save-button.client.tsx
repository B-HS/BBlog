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
    visibleLabel?: string
    icon: ReactNode
    variant: 'outline' | 'signal'
}

export const EditorSaveButton: FC<EditorSaveButtonProps> = ({ intent, label, visibleLabel, icon, variant }) => {
    const { savingIntent, requestSave } = useEditorSession()

    const isSavingThis = savingIntent === intent
    const isSavingOther = savingIntent !== null && !isSavingThis

    return (
        <Button
            type='button'
            variant={variant}
            size={visibleLabel ? 'bar-sm' : 'bar-icon'}
            data-slot={`editor-save-${intent}`}
            aria-label={label}
            aria-busy={isSavingThis}
            aria-disabled={isSavingThis}
            disabled={isSavingOther}
            onClick={() => requestSave(intent)}
            className={cn(isSavingThis && 'cursor-progress')}>
            {isSavingThis ? <Spinner aria-hidden='true' className='size-3.5 text-current' /> : icon}
            {visibleLabel ? <span className='hidden sm:inline'>{visibleLabel}</span> : null}
        </Button>
    )
}
