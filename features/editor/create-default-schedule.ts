import { SCHEDULE_DEFAULT_LEAD_MS, SCHEDULE_STEP_MINUTES } from '@features/editor/editor.constant'
import { toKstScheduleParts } from '@features/editor/to-kst-schedule-parts'

const MINUTE_MS = 60 * 1000
const STEP_MS = SCHEDULE_STEP_MINUTES * MINUTE_MS

export const createDefaultSchedule = (now: number) => {
    const roundedAt = Math.ceil((now + SCHEDULE_DEFAULT_LEAD_MS) / STEP_MS) * STEP_MS

    return toKstScheduleParts(new Date(roundedAt).toISOString())
}
