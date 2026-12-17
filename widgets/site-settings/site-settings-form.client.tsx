'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { FileWarning, RotateCw, Save, Upload } from 'lucide-react'
import { useEffect, useRef, useState, type FC } from 'react'
import { useForm, useFormState, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { Button } from '@sharpening/shadcn/components/button'
import { Marker } from '@sharpening/shadcn/components/marker'
import { Spinner } from '@sharpening/shadcn/components/spinner'
import { cn } from '@sharpening/shadcn/lib/cn'
import { saveSiteSettingsAction } from '@entities/site-settings.action'
import { fetchAdminSiteSettings } from '@entities/site-settings.client'
import type { AdminSiteSettings } from '@entities/site-settings.schema'
import { EditorNotice } from '@features/editor/editor-notice'
import { formatKstTime } from '@features/editor/format-kst-time'
import {
    siteSettingsFormSchema,
    toSiteSettingsSaveRequest,
    toSiteSettingsFormValues,
    type SiteSettingsFormValues,
} from '@features/site-settings/site-settings-form.schema'
import type { ApiFailureCode } from '@lib/api/api-response.schema'
import { runServerAction } from '@lib/api/run-server-action'
import { PageBar } from '@widgets/page-bar/page-bar'
import { SiteLinkSectionEditor } from '@widgets/site-settings/site-link-section-editor.client'
import { SiteProfileSectionEditor } from '@widgets/site-settings/site-profile-section-editor.client'

type SiteSettingsFormProps = { initial: AdminSiteSettings }

type SaveProblem = 'conflict' | 'failed'

const INVALID_FIELD_SELECTOR = '[aria-invalid="true"], [data-section-error]'
const SAVE_ERROR_FALLBACK = '저장하지 못했습니다. 입력한 내용은 그대로 남아 있으니 잠시 뒤 다시 시도해 주세요.'
const SAVE_ERROR_MESSAGE: Partial<Record<ApiFailureCode, string>> = {
    VALIDATION_ERROR: '서버가 입력을 받지 않았습니다. 프로필과 링크의 이름 · 주소를 확인해 주세요.',
    UNAUTHORIZED: '로그인이 풀렸습니다. 입력한 내용을 따로 복사해 두고 다시 로그인해 주세요.',
    FORBIDDEN: '사이트 설정을 바꿀 권한이 없습니다.',
    NETWORK: '서버에 연결하지 못했습니다. 입력한 내용은 그대로 남아 있으니 연결을 확인한 뒤 다시 시도해 주세요.',
}
const RELOAD_FAILED_MESSAGE = '최신 내용을 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.'

const toPayloadKey = (values: SiteSettingsFormValues) => JSON.stringify(toSiteSettingsSaveRequest(values, ''))

export const SiteSettingsForm: FC<SiteSettingsFormProps> = ({ initial }) => {
    const formRef = useRef<HTMLFormElement>(null)

    const [version, setVersion] = useState(initial.version)
    const [savedValues, setSavedValues] = useState(() => toSiteSettingsFormValues(initial))
    const [savedAt, setSavedAt] = useState<string | null>(null)
    const [isSaving, setIsSaving] = useState(false)
    const [isReloading, setIsReloading] = useState(false)
    const [problem, setProblem] = useState<SaveProblem | null>(null)

    const { control, handleSubmit, reset } = useForm<SiteSettingsFormValues>({
        resolver: zodResolver(siteSettingsFormSchema),
        defaultValues: savedValues,
        shouldFocusError: false,
    })
    const [profile, about, tools] = useWatch({ control, name: ['profile', 'about', 'tools'] })
    const { errors } = useFormState({ control })

    const isDirty = toPayloadKey({ profile, about, tools }) !== toPayloadKey(savedValues)
    const hasErrors = Object.keys(errors).length > 0
    const isBusy = isSaving || isReloading

    const applyLatest = (latest: AdminSiteSettings) => {
        const values = toSiteSettingsFormValues(latest)
        reset(values)
        setSavedValues(values)
        setVersion(latest.version)
    }

    const save = async (values: SiteSettingsFormValues, baseVersion: string) => {
        setIsSaving(true)
        const result = await runServerAction(() => saveSiteSettingsAction(toSiteSettingsSaveRequest(values, baseVersion)))
        setIsSaving(false)

        if (result.ok) {
            applyLatest(result.data)
            setProblem(null)
            setSavedAt(new Date().toISOString())
            toast.success('사이트 설정을 저장했습니다')
            return
        }

        if (result.code === 'BLOG_SITE_LINK_CONFLICT') {
            setProblem('conflict')
            return
        }

        setProblem('failed')
        toast.error(SAVE_ERROR_MESSAGE[result.code] ?? SAVE_ERROR_FALLBACK)
    }

    const focusFirstInvalid = () =>
        window.setTimeout(() => {
            const target = formRef.current?.querySelector(INVALID_FIELD_SELECTOR)
            if (target instanceof HTMLElement) target.focus()
        })

    const handleSave = handleSubmit((values) => save(values, version), focusFirstInvalid)

    const loadLatest = async () => {
        setIsReloading(true)
        try {
            return await fetchAdminSiteSettings()
        } catch {
            toast.error(RELOAD_FAILED_MESSAGE)
            return null
        } finally {
            setIsReloading(false)
        }
    }

    const handleReload = async () => {
        const latest = await loadLatest()
        if (!latest) return

        applyLatest(latest)
        setProblem(null)
        toast.success('최신 내용을 불러왔습니다')
    }

    const handleOverwrite = async () => {
        const latest = await loadLatest()
        if (!latest) return

        await handleSubmit((values) => save(values, latest.version), focusFirstInvalid)()
    }

    const resolveMarker = () => {
        if (isSaving) return { state: 'saving', tone: 'neutral', label: '저장 중' } as const
        if (problem === 'conflict') return { state: 'conflict', tone: 'destructive', label: '저장 충돌' } as const
        if (hasErrors) return { state: 'invalid', tone: 'destructive', label: '입력 확인 필요' } as const
        if (problem === 'failed') return { state: 'failed', tone: 'destructive', label: '저장 실패' } as const
        if (isDirty) return { state: 'dirty', tone: 'warning', label: '저장 안 된 변경' } as const
        if (savedAt) return { state: 'saved', tone: 'success', label: `저장됨 ${formatKstTime(savedAt)}` } as const

        return null
    }
    const marker = resolveMarker()

    useEffect(() => {
        if (!isDirty) return

        const handleBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault()
        window.addEventListener('beforeunload', handleBeforeUnload)

        return () => window.removeEventListener('beforeunload', handleBeforeUnload)
    }, [isDirty])

    return (
        <form ref={formRef} data-slot='site-settings-form' noValidate onSubmit={handleSave} className='flex flex-1 flex-col'>
            <PageBar
                eyebrow='SETTINGS'
                title='사이트 설정'
                endActions={[
                    <Button
                        key='save'
                        type='submit'
                        variant='signal'
                        size='bar-sm'
                        data-slot='site-settings-save'
                        aria-label='저장'
                        aria-busy={isSaving}
                        disabled={!isDirty || isBusy}
                        className={cn(isSaving && 'cursor-progress')}>
                        {isSaving ? <Spinner aria-hidden='true' className='size-3.5 text-current' /> : <Save aria-hidden='true' />}
                        <span className='hidden sm:inline'>저장</span>
                    </Button>,
                ]}>
                {marker ? (
                    <Marker
                        role='status'
                        data-slot='site-settings-marker'
                        data-state={marker.state}
                        tone={marker.tone}
                        label={marker.label}
                        className='shrink-0 max-sm:[&>span:last-child]:sr-only'
                    />
                ) : null}
            </PageBar>
            {problem === 'conflict' ? (
                <EditorNotice
                    slot='site-settings-conflict-alert'
                    variant='destructive'
                    icon={<FileWarning aria-hidden='true' className='text-destructive' />}
                    title='다른 곳에서 바뀌었습니다'
                    description='다른 탭이나 기기에서 먼저 저장했습니다. 지금 입력한 내용은 그대로 남아 있습니다. 최신 내용을 불러오면 지금 입력은 사라지고, 내 내용으로 덮어쓰면 다른 곳에서 바꾼 내용이 사라집니다.'
                    actions={
                        <>
                            <Button type='button' variant='outline' size='sm' disabled={isBusy} onClick={handleReload}>
                                {isReloading ? <Spinner aria-hidden='true' className='size-3.5' /> : <RotateCw aria-hidden='true' />}
                                최신 내용 불러오기
                            </Button>
                            <Button type='button' variant='destructive' size='sm' disabled={isBusy} onClick={handleOverwrite}>
                                <Upload aria-hidden='true' />내 내용으로 덮어쓰기
                            </Button>
                        </>
                    }
                />
            ) : null}
            <SiteProfileSectionEditor control={control} />
            <SiteLinkSectionEditor control={control} section='about' eyebrow='ABOUT' title='소개' />
            <SiteLinkSectionEditor control={control} section='tools' eyebrow='TOOLS' title='도구' />
            <div aria-hidden='true' className='min-h-12 flex-1' />
        </form>
    )
}
