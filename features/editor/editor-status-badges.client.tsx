'use client'

import type { FC } from 'react'
import { Badge } from '@sharpening/shadcn/components/badge'
import { Marker } from '@sharpening/shadcn/components/marker'
import { EDITOR_REQUIRED_FIELD_LABEL } from '@features/editor/editor.constant'
import type { EditorPostStatus, EditorSession } from '@features/editor/editor.type'
import { formatKstTime } from '@features/editor/format-kst-time'
import { useEditorSession } from '@features/editor/use-editor-session'

type SaveMarker = {
    state: 'saving' | 'conflict' | 'failed' | 'dirty' | 'saved'
    tone: 'neutral' | 'destructive' | 'warning' | 'success'
    label: string
}

const STATUS_BADGE = {
    draft: { label: '초안', variant: 'warning' },
    scheduled: { label: '예약', variant: 'signal' },
    published: { label: '공개', variant: 'success' },
} as const satisfies Record<Exclude<EditorPostStatus, 'unsaved'>, { label: string; variant: string }>

const DRAFT_SAVED_PREFIX = '작업본 '
const DIRTY_LABEL = '저장 안 된 변경'

const resolveSaveMarker = ({ isSaving, problem, isDirty, lastSavedAt, saved }: EditorSession): SaveMarker | null => {
    if (isSaving) return { state: 'saving', tone: 'neutral', label: '저장 중' }
    if (problem?.kind === 'conflict') return { state: 'conflict', tone: 'destructive', label: '저장 충돌' }
    if (problem?.kind === 'unconfirmed') return { state: 'failed', tone: 'destructive', label: '저장 확인 필요' }
    if (problem?.kind === 'incomplete') {
        const missingLabels = problem.fields.map((field) => EDITOR_REQUIRED_FIELD_LABEL[field]).join(', ')
        return { state: 'dirty', tone: 'warning', label: `${DIRTY_LABEL} · ${missingLabels} 비어 있음` }
    }
    if (problem?.kind === 'invalid' || (problem?.kind === 'error' && problem.intent === 'save'))
        return { state: 'failed', tone: 'destructive', label: '저장 실패' }
    if (isDirty) return { state: 'dirty', tone: 'warning', label: DIRTY_LABEL }
    if (!lastSavedAt) return null

    return { state: 'saved', tone: 'success', label: `${saved.hasDraft ? DRAFT_SAVED_PREFIX : ''}저장됨 ${formatKstTime(lastSavedAt)}` }
}

export const EditorStatusBadges: FC = () => {
    const session = useEditorSession()
    const { status, isPublicHidden } = session.saved

    const statusBadge = status === 'unsaved' ? null : STATUS_BADGE[status]
    const saveMarker = resolveSaveMarker(session)

    return (
        <>
            {statusBadge && (
                <Badge data-slot='editor-status-badge' data-status={status} variant={statusBadge.variant} className='shrink-0'>
                    {statusBadge.label}
                </Badge>
            )}
            {isPublicHidden && status !== 'unsaved' && (
                <Badge variant='outline' className='shrink-0'>
                    숨김
                </Badge>
            )}
            {saveMarker && (
                <Marker
                    role='status'
                    data-slot={saveMarker.state === 'dirty' ? 'editor-dirty-marker' : 'editor-save-marker'}
                    data-state={saveMarker.state}
                    tone={saveMarker.tone}
                    label={saveMarker.label}
                    className='shrink-0 max-sm:[&>span:last-child]:sr-only'
                />
            )}
        </>
    )
}
