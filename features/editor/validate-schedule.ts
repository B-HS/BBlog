import { SCHEDULE_MAX_AHEAD_MS, SCHEDULE_MIN_LEAD_MS } from '@features/editor/editor.constant'
import type { ScheduleInput } from '@features/editor/editor.type'
import { createKstOffsetIso } from '@features/editor/create-kst-offset-iso'

const SCHEDULE_ERROR = {
    MISSING: '예약 날짜와 시각을 고르세요',
    TOO_SOON: '예약 시각은 지금부터 1분 뒤 이후여야 합니다',
    TOO_FAR: '예약은 지금부터 366일 안으로만 할 수 있습니다',
} as const

export const validateSchedule = ({ date, time }: Pick<ScheduleInput, 'date' | 'time'>, now: number) => {
    const scheduledAt = date && time ? Date.parse(createKstOffsetIso(date, time)) : Number.NaN

    if (Number.isNaN(scheduledAt)) return SCHEDULE_ERROR.MISSING
    if (scheduledAt < now + SCHEDULE_MIN_LEAD_MS) return SCHEDULE_ERROR.TOO_SOON
    if (scheduledAt > now + SCHEDULE_MAX_AHEAD_MS) return SCHEDULE_ERROR.TOO_FAR

    return null
}
