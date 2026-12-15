'use client'

import type { FC } from 'react'
import { useFormState } from 'react-hook-form'
import { Badge } from '@sharpening/shadcn/components/badge'
import { Marker } from '@sharpening/shadcn/components/marker'
import type { EditorFormValues } from '@features/editor/editor-form.schema'
import { useEditorSession } from '@features/editor/use-editor-session'

const STATUS_BADGE = {
    draft: { label: '초안', variant: 'warning' },
    published: { label: '공개', variant: 'success' },
} as const

export const EditorStatusBadges: FC = () => {
    const { isDirty } = useFormState<EditorFormValues>()
    const { savedPost } = useEditorSession()

    const statusBadge = savedPost.status === 'unsaved' ? null : STATUS_BADGE[savedPost.status]

    return (
        <>
            {statusBadge && (
                <Badge data-slot='editor-status-badge' variant={statusBadge.variant} className='shrink-0'>
                    {statusBadge.label}
                </Badge>
            )}
            {savedPost.isHide && (
                <Badge variant='outline' className='shrink-0'>
                    숨김
                </Badge>
            )}
            {isDirty && (
                <Marker
                    data-slot='editor-dirty-marker'
                    tone='warning'
                    label='저장 안 된 변경'
                    className='shrink-0 max-sm:[&>span:last-child]:sr-only'
                />
            )}
        </>
    )
}
