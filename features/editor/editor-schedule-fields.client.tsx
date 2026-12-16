'use client'

import type { FC } from 'react'
import { DatePicker } from '@sharpening/shadcn/components/date-picker'
import { Field, FieldError, FieldLabel } from '@sharpening/shadcn/components/field'
import { NativeSelect } from '@sharpening/shadcn/components/native-select'
import { EDITOR_ELEMENT_ID, KST_LABEL, SCHEDULE_STEP_MINUTES } from '@features/editor/editor.constant'
import { useEditorSession } from '@features/editor/use-editor-session'

const HOURS_PER_DAY = 24
const MINUTES_PER_HOUR = 60
const TIME_PART_LENGTH = 2
const DATE_PART_LENGTH = 2

const padTimePart = (value: number) => String(value).padStart(TIME_PART_LENGTH, '0')

const HOUR_OPTIONS = Array.from({ length: HOURS_PER_DAY }, (_, hour) => padTimePart(hour))
const MINUTE_OPTIONS = Array.from({ length: MINUTES_PER_HOUR / SCHEDULE_STEP_MINUTES }, (_, step) => padTimePart(step * SCHEDULE_STEP_MINUTES))

const toCalendarDate = (date: string) => {
    const [year, month, day] = date.split('-').map(Number)
    if (!year || !month || !day) return undefined

    return new Date(year, month - 1, day)
}

const toDateValue = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(DATE_PART_LENGTH, '0')}-${String(date.getDate()).padStart(DATE_PART_LENGTH, '0')}`

const withCurrentOption = (options: readonly string[], current: string) =>
    current && !options.includes(current) ? [...options, current].toSorted() : options

export const EditorScheduleFields: FC = () => {
    const { schedule, setSchedule, scheduleError, operation } = useEditorSession()

    const [hour = '', minute = ''] = schedule.time.split(':')
    const isInvalid = Boolean(scheduleError)
    const isLocked = operation !== null

    const changeTime = (nextHour: string, nextMinute: string) => setSchedule({ ...schedule, time: `${nextHour}:${nextMinute}` })

    return (
        <Field data-slot='editor-schedule'>
            <div className='flex items-center justify-between gap-3'>
                <FieldLabel htmlFor={EDITOR_ELEMENT_ID.SCHEDULE_DATE} data-invalid={isInvalid}>
                    예약 시각
                </FieldLabel>
                <span className='font-mono text-2xs text-muted-foreground'>{KST_LABEL} · UTC+9</span>
            </div>
            <div className='flex min-w-0 items-center gap-1.5'>
                <DatePicker
                    id={EDITOR_ELEMENT_ID.SCHEDULE_DATE}
                    ariaLabel='예약 날짜'
                    value={toCalendarDate(schedule.date)}
                    onChange={(date) => setSchedule({ ...schedule, date: toDateValue(date) })}
                    disabled={isLocked}
                    className='min-w-0 flex-1'
                />
                <NativeSelect
                    id={EDITOR_ELEMENT_ID.SCHEDULE_HOUR}
                    aria-label='예약 시'
                    aria-invalid={isInvalid}
                    aria-describedby={isInvalid ? EDITOR_ELEMENT_ID.SCHEDULE_ERROR : undefined}
                    disabled={isLocked}
                    value={hour}
                    onChange={(event) => changeTime(event.target.value, minute)}
                    className='w-16 shrink-0 font-mono tabular-nums'>
                    {withCurrentOption(HOUR_OPTIONS, hour).map((option) => (
                        <option key={option} value={option}>
                            {option}
                        </option>
                    ))}
                </NativeSelect>
                <span aria-hidden='true' className='font-mono text-xs text-muted-foreground'>
                    :
                </span>
                <NativeSelect
                    id={EDITOR_ELEMENT_ID.SCHEDULE_MINUTE}
                    aria-label='예약 분'
                    aria-invalid={isInvalid}
                    aria-describedby={isInvalid ? EDITOR_ELEMENT_ID.SCHEDULE_ERROR : undefined}
                    disabled={isLocked}
                    value={minute}
                    onChange={(event) => changeTime(hour, event.target.value)}
                    className='w-16 shrink-0 font-mono tabular-nums'>
                    {withCurrentOption(MINUTE_OPTIONS, minute).map((option) => (
                        <option key={option} value={option}>
                            {option}
                        </option>
                    ))}
                </NativeSelect>
            </div>
            <FieldError id={EDITOR_ELEMENT_ID.SCHEDULE_ERROR}>{scheduleError}</FieldError>
        </Field>
    )
}
