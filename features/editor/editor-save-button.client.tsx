'use client'

import type { FC, ReactNode } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { Spinner } from '@sharpening/shadcn/components/spinner'
import { cn } from '@sharpening/shadcn/lib/cn'

type EditorSaveButtonProps = {
    intent: 'publish' | 'update' | 'draft'
    label: string
    visibleLabel?: string
    icon: ReactNode
    variant: 'outline' | 'signal'
    isBusy: boolean
    isDisabled: boolean
    onClick: () => void
}

export const EditorSaveButton: FC<EditorSaveButtonProps> = ({ intent, label, visibleLabel, icon, variant, isBusy, isDisabled, onClick }) => (
    <Button
        type='button'
        variant={variant}
        size={visibleLabel ? 'bar-sm' : 'bar-icon'}
        data-slot={`editor-save-${intent}`}
        aria-label={label}
        aria-busy={isBusy}
        aria-disabled={isBusy}
        disabled={isDisabled}
        onClick={() => {
            if (!isBusy) onClick()
        }}
        className={cn(isBusy && 'cursor-progress')}>
        {isBusy ? <Spinner aria-hidden='true' className='size-3.5 text-current' /> : icon}
        {visibleLabel ? <span className='hidden sm:inline'>{visibleLabel}</span> : null}
    </Button>
)
