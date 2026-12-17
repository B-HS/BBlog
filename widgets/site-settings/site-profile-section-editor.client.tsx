'use client'

import { X } from 'lucide-react'
import type { FC } from 'react'
import { useController, type Control } from 'react-hook-form'
import { Button } from '@sharpening/shadcn/components/button'
import { DatePicker } from '@sharpening/shadcn/components/date-picker'
import { Input } from '@sharpening/shadcn/components/input'
import { SiteProfileFieldRow } from '@features/site-settings/site-profile-field-row'
import type { SiteSettingsFormValues } from '@features/site-settings/site-settings-form.schema'
import { SectionBar } from '@widgets/section-bar/section-bar'

type SiteProfileSectionEditorProps = { control: Control<SiteSettingsFormValues> }

type ProfileTextFieldProps = SiteProfileSectionEditorProps & {
    field: 'name' | 'handle' | 'roleLabel' | 'tagline' | 'logBio' | 'location'
}

const TITLE_ID = 'site-settings-profile'
const DATE_PART_LENGTH = 2

const PROFILE_TEXT_FIELD = {
    name: { label: '이름', description: '글 왼쪽 프로필, 로그 상단, 푸터, OG 카드, 검색 정보에 나옵니다.', placeholder: 'Hyunseok Byun' },
    handle: { label: '핸들', description: '글 왼쪽 프로필과 검색 정보의 별칭입니다.', placeholder: '@B-HS' },
    roleLabel: { label: '직함', description: '글 왼쪽 프로필, 로그 상단, OG 카드가 같은 값을 씁니다.', placeholder: 'Frontend Developer' },
    tagline: { label: '한 줄 소개', description: '홈 소개, 글 왼쪽 프로필, OG 카드 위 줄에 나옵니다.', placeholder: '잡식성 개발자' },
    logBio: { label: '로그 문구', description: '로그 상단 이름 아래 줄입니다. 비우면 그 줄을 그리지 않습니다.', placeholder: '비워 둘 수 있습니다' },
    location: { label: '위치', description: '로그 상단 정보입니다. 비우면 그 칸을 뺍니다.', placeholder: '비워 둘 수 있습니다' },
} as const

const PROFILE_TEXT_FIELD_ORDER = ['name', 'handle', 'roleLabel', 'tagline', 'logBio'] as const

const toCalendarDate = (value: string | null) => {
    if (!value) return undefined

    const [year, month, day] = value.split('-').map(Number)

    return new Date(year, month - 1, day)
}

const toDateOnly = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(DATE_PART_LENGTH, '0')}-${String(date.getDate()).padStart(DATE_PART_LENGTH, '0')}`

const ProfileTextField: FC<ProfileTextFieldProps> = ({ control, field }) => {
    const { field: input, fieldState } = useController({ control, name: `profile.${field}` })
    const { label, description, placeholder } = PROFILE_TEXT_FIELD[field]
    const inputId = `site-profile-${field}`
    const errorId = `${inputId}-error`
    const error = fieldState.error?.message

    return (
        <SiteProfileFieldRow field={field} label={label} labelFor={inputId} description={description} error={error} errorId={errorId}>
            <Input
                ref={input.ref}
                id={inputId}
                name={input.name}
                value={input.value}
                onChange={input.onChange}
                onBlur={input.onBlur}
                placeholder={placeholder}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? errorId : undefined}
            />
        </SiteProfileFieldRow>
    )
}

export const SiteProfileSectionEditor: FC<SiteProfileSectionEditorProps> = ({ control }) => {
    const startedOn = useController({ control, name: 'profile.startedOn' })
    const startedOnError = startedOn.fieldState.error?.message

    return (
        <section data-slot='site-profile-section' aria-labelledby={TITLE_ID} className='flex flex-col'>
            <SectionBar eyebrow='PROFILE' title='프로필' titleId={TITLE_ID} />
            <ul aria-label='프로필 항목' className='flex flex-col'>
                {PROFILE_TEXT_FIELD_ORDER.map((field) => (
                    <ProfileTextField key={field} control={control} field={field} />
                ))}
                <SiteProfileFieldRow
                    field='startedOn'
                    label='시작일'
                    labelFor='site-profile-startedOn'
                    description='로그 상단 정보입니다. 비우면 그 칸을 뺍니다.'
                    error={startedOnError}
                    errorId='site-profile-startedOn-error'>
                    <div className='flex min-w-0 items-center gap-1'>
                        <DatePicker
                            id='site-profile-startedOn'
                            ariaLabel='시작일'
                            placeholder='비어 있음'
                            value={toCalendarDate(startedOn.field.value)}
                            onChange={(date) => startedOn.field.onChange(toDateOnly(date))}
                            className='min-w-0 flex-1'
                        />
                        <Button
                            type='button'
                            variant='ghost'
                            size='icon-sm'
                            aria-label='시작일 비우기'
                            disabled={startedOn.field.value === null}
                            onClick={() => startedOn.field.onChange(null)}
                            className='text-muted-foreground hover:text-foreground'>
                            <X aria-hidden='true' />
                        </Button>
                    </div>
                </SiteProfileFieldRow>
                <ProfileTextField control={control} field='location' />
            </ul>
        </section>
    )
}
