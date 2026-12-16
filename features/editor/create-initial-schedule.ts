import type { EditorSavedState, ScheduleInput } from '@features/editor/editor.type'
import { toKstScheduleParts } from '@features/editor/to-kst-schedule-parts'

export const createInitialSchedule = ({ status, publishedAt }: Pick<EditorSavedState, 'status' | 'publishedAt'>): ScheduleInput => {
    if (status === 'scheduled' && publishedAt) return { mode: 'schedule', ...toKstScheduleParts(publishedAt) }

    return { mode: 'now', date: '', time: '' }
}
