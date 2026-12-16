'use client'

import { CalendarClock, Send } from 'lucide-react'
import type { FC } from 'react'
import { Label } from '@sharpening/shadcn/components/label'
import { ToggleGroup, ToggleGroupItem } from '@sharpening/shadcn/components/toggle-group'
import { createDefaultSchedule } from '@features/editor/create-default-schedule'
import { EditorPublishStatus } from '@features/editor/editor-publish-status.client'
import { EditorScheduleFields } from '@features/editor/editor-schedule-fields.client'
import { useEditorSession } from '@features/editor/use-editor-session'

const PUBLISH_MODE_LABEL_ID = 'editor-publish-mode-label'

export const EditorPublishFields: FC = () => {
    const { saved, schedule, setSchedule, operation } = useEditorSession()

    const isModeShown = saved.status !== 'published'

    const handleModeChange = (value: string) => {
        if (value === 'now') {
            setSchedule({ ...schedule, mode: 'now' })
            return
        }
        if (value !== 'schedule') return

        setSchedule(schedule.date && schedule.time ? { ...schedule, mode: 'schedule' } : { mode: 'schedule', ...createDefaultSchedule(Date.now()) })
    }

    return (
        <div data-slot='editor-publish' className='flex flex-col gap-3 border-b border-border p-3.5'>
            <EditorPublishStatus />
            {isModeShown && (
                <div className='flex flex-col gap-1.5'>
                    <Label id={PUBLISH_MODE_LABEL_ID}>발행 시점</Label>
                    <ToggleGroup
                        type='single'
                        value={schedule.mode}
                        onValueChange={handleModeChange}
                        aria-labelledby={PUBLISH_MODE_LABEL_ID}
                        disabled={operation !== null}
                        data-slot='editor-publish-mode'
                        className='self-start'>
                        <ToggleGroupItem value='now' data-slot='editor-publish-mode-now'>
                            <Send aria-hidden='true' />
                            즉시
                        </ToggleGroupItem>
                        <ToggleGroupItem value='schedule' data-slot='editor-publish-mode-schedule'>
                            <CalendarClock aria-hidden='true' />
                            예약
                        </ToggleGroupItem>
                    </ToggleGroup>
                </div>
            )}
            {isModeShown && schedule.mode === 'schedule' && <EditorScheduleFields />}
        </div>
    )
}
