import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import type { ActionResult } from '@lib/api/action-result.type'
import type { ApiFailureCode } from '@lib/api/api-response.schema'
import { formatDateTime } from '@lib/format/date'
import type { PostMutationResult } from '@entities/post-admin.schema'
import { createPostAction, discardPostDraftAction, publishPostAction, savePostDraftAction, unpublishPostAction } from '@entities/post.action'
import { fetchPostEditorState } from '@entities/post.client'
import { createEditorSnapshot } from '@features/editor/create-editor-snapshot'
import { createInitialSchedule } from '@features/editor/create-initial-schedule'
import { createKstOffsetIso } from '@features/editor/create-kst-offset-iso'
import {
    AUTOSAVE_DEBOUNCE_MS,
    AUTOSAVE_MAX_INTERVAL_MS,
    AUTOSAVE_RETRY_MS,
    BACKUP_DEBOUNCE_MS,
    EDITOR_PATH,
    EDITOR_REQUIRED_FIELD_LABEL,
    EDITOR_TOAST,
    KST_LABEL,
    NEW_POST_REVISION,
} from '@features/editor/editor.constant'
import type {
    ConflictIntent,
    EditorBackupOffer,
    EditorDraftProblem,
    EditorHandoff,
    EditorMode,
    EditorOperation,
    EditorProblem,
    EditorRequiredField,
    EditorSavedState,
    EditorSnapshot,
    EditorTab,
    SaveOutcome,
    ScheduleInput,
} from '@features/editor/editor.type'
import { EDITOR_BACKUP_STORAGE } from '@features/editor/editor-backup-storage'
import { EDITOR_DRAFT_SCHEMA } from '@features/editor/editor-draft.schema'
import { EDITOR_FORM_SCHEMA, type EditorFormValues } from '@features/editor/editor-form.schema'
import { EDITOR_HANDOFF_STORE } from '@features/editor/editor-handoff-store'
import { hasEditorContent } from '@features/editor/has-editor-content'
import { isSameEditorValues } from '@features/editor/is-same-editor-values'
import { runEditorAction } from '@features/editor/run-editor-action'
import type { EditorForm } from '@features/editor/use-editor-form'
import { validateSchedule } from '@features/editor/validate-schedule'

type Timer = ReturnType<typeof setTimeout>

type TimerRef = { current: Timer | null }

type PublishResult = ActionResult<Pick<PostMutationResult, 'postId' | 'status' | 'publishedAt' | 'revision'>>

type UseEditorControllerProps = {
    form: EditorForm
    mode: EditorMode
    initialSnapshot: EditorSnapshot
    handoff: EditorHandoff | null
}

const DRAFT_LIMITED_FIELDS = ['title', 'description', 'categoryId', 'tagIds'] as const
const UNCONFIRMED_CREATE_CODES: ReadonlySet<ApiFailureCode> = new Set(['NETWORK', 'INTERNAL_ERROR'])
const MAX_TIMEOUT_MS = 2_147_483_647
const WRITE_TAB_FIELDS: ReadonlySet<string> = new Set(['title', 'description'])

const isDraftProblem = (problem: EditorProblem | null) => problem?.kind === 'invalid' || problem?.kind === 'incomplete'

const isPinnedProblem = (problem: EditorProblem | null) =>
    problem?.kind === 'conflict' || problem?.kind === 'unconfirmed' || (problem?.kind === 'error' && problem.intent === 'reload')

const isRequiredField = (field: PropertyKey): field is EditorRequiredField => Object.hasOwn(EDITOR_REQUIRED_FIELD_LABEL, field)

const clearTimer = (timerRef: TimerRef) => {
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = null
}

const resolvePublishedAt = (status: EditorSavedState['status'], schedule: ScheduleInput) => {
    if (status === 'published') return undefined
    if (schedule.mode === 'schedule') return createKstOffsetIso(schedule.date, schedule.time)

    return status === 'scheduled' ? null : undefined
}

const loadLatestSnapshot = async (postId: number) => {
    try {
        return createEditorSnapshot(await fetchPostEditorState(postId))
    } catch {
        return null
    }
}

/**
 * Owns everything the editor persists: autosave (2s debounce, 15s ceiling, immediately when the tab hides),
 * the single-flight save queue, publish · schedule · unpublish · discard, 409 conflicts, the local backup and the
 * `/write` → `/edit/{id}` address change.
 */
export const useEditorController = ({ form, mode, initialSnapshot, handoff }: UseEditorControllerProps) => {
    const initialSchedule = handoff?.schedule ?? createInitialSchedule(initialSnapshot.saved)

    const savedRef = useRef(initialSnapshot.saved)
    const lastSavedValuesRef = useRef<EditorFormValues>(initialSnapshot.values)
    const publicValuesRef = useRef(initialSnapshot.publicValues)
    const saveRunRef = useRef<Promise<SaveOutcome> | null>(null)
    const hasPendingSaveRef = useRef(false)
    const operationRef = useRef<EditorOperation | null>(null)
    const isBlockedRef = useRef(false)
    const hasInvalidDraftRef = useRef(false)
    const debounceTimerRef = useRef<Timer | null>(null)
    const maxIntervalTimerRef = useRef<Timer | null>(null)
    const retryTimerRef = useRef<Timer | null>(null)
    const backupTimerRef = useRef<Timer | null>(null)
    const lastSavedAtRef = useRef<string | null>(handoff?.lastSavedAt ?? null)
    const activeTabRef = useRef<EditorTab>(handoff?.activeTab ?? 'write')
    const scheduleRef = useRef<ScheduleInput>(initialSchedule)
    const backupOfferBaseValuesRef = useRef<EditorFormValues | null>(null)

    const [saved, setSaved] = useState(initialSnapshot.saved)
    const [operation, setOperation] = useState<EditorOperation | null>(null)
    const [isSaving, setIsSaving] = useState(false)
    const [isDirty, setIsDirty] = useState(() => (handoff ? !isSameEditorValues(handoff.values, initialSnapshot.values) : false))
    const [lastSavedAt, setLastSavedAt] = useState(handoff?.lastSavedAt ?? null)
    const [problem, setProblem] = useState<EditorProblem | null>(null)
    const [isDraftStale, setIsDraftStale] = useState(initialSnapshot.isDraftStale)
    const [backupOffer, setBackupOffer] = useState<EditorBackupOffer | null>(null)
    const [activeTab, setActiveTabState] = useState<EditorTab>(handoff?.activeTab ?? 'write')
    const [schedule, setScheduleState] = useState(initialSchedule)
    const [scheduleError, setScheduleError] = useState<string | null>(null)

    const writeHandoff = () => {
        const { postId } = savedRef.current
        if (mode !== 'create' || postId === null) return

        EDITOR_HANDOFF_STORE.write({
            postId,
            values: form.getValues(),
            activeTab: activeTabRef.current,
            schedule: scheduleRef.current,
            lastSavedAt: lastSavedAtRef.current,
            writtenAt: Date.now(),
        })
    }

    const setActiveTab = (tab: EditorTab) => {
        activeTabRef.current = tab
        setActiveTabState(tab)
        writeHandoff()
    }

    const setSchedule = (nextSchedule: ScheduleInput) => {
        scheduleRef.current = nextSchedule
        setScheduleState(nextSchedule)
        setScheduleError(null)
        writeHandoff()
    }

    const updateSaved = (patch: Partial<EditorSavedState>) => {
        savedRef.current = { ...savedRef.current, ...patch }
        setSaved(savedRef.current)
    }

    const settleElapsedSchedule = () => {
        const { status, publishedAt } = savedRef.current
        if (status !== 'scheduled' || publishedAt === null || Date.parse(publishedAt) > Date.now()) return

        updateSaved({ status: 'published' })
        scheduleRef.current = createInitialSchedule(savedRef.current)
        setScheduleState(scheduleRef.current)
    }

    const clearAutosaveTimers = () => {
        clearTimer(debounceTimerRef)
        clearTimer(maxIntervalTimerRef)
        clearTimer(retryTimerRef)
    }

    const writeBackupNow = () => {
        clearTimer(backupTimerRef)
        EDITOR_BACKUP_STORAGE.write(savedRef.current.postId, { values: form.getValues(), savedAt: new Date().toISOString() })
    }

    const markSaved = (values: EditorFormValues, savedAt: string) => {
        lastSavedValuesRef.current = values
        lastSavedAtRef.current = savedAt
        setLastSavedAt(savedAt)

        const isStillDirty = !isSameEditorValues(form.getValues(), values)
        setIsDirty(isStillDirty)
        if (isStillDirty) {
            writeBackupNow()
            return
        }

        clearTimer(backupTimerRef)
        EDITOR_BACKUP_STORAGE.remove(savedRef.current.postId)
    }

    const resetValues = (values: EditorFormValues) => {
        clearAutosaveTimers()
        clearTimer(backupTimerRef)
        lastSavedValuesRef.current = values
        form.reset(values, { keepFieldsRef: true })
        setIsDirty(false)
    }

    const applySnapshot = (snapshot: EditorSnapshot) => {
        savedRef.current = snapshot.saved
        setSaved(snapshot.saved)
        publicValuesRef.current = snapshot.publicValues
        setIsDraftStale(snapshot.isDraftStale)
        scheduleRef.current = createInitialSchedule(snapshot.saved)
        setScheduleState(scheduleRef.current)
        resetValues(snapshot.values)
    }

    const isStrictDraft = () => savedRef.current.status === 'scheduled'

    const reportDraftErrors = (values: EditorFormValues, isStrict: boolean): EditorDraftProblem | null => {
        const parsed = (isStrict ? EDITOR_FORM_SCHEMA : EDITOR_DRAFT_SCHEMA).safeParse(values)

        if (parsed.success) {
            if (!hasInvalidDraftRef.current) return null
            hasInvalidDraftRef.current = false
            form.clearErrors([...DRAFT_LIMITED_FIELDS])
            setProblem((current) => (isDraftProblem(current) ? null : current))
            return null
        }

        hasInvalidDraftRef.current = true
        form.clearErrors([...DRAFT_LIMITED_FIELDS])
        parsed.error.issues.forEach((issue) => {
            const field = DRAFT_LIMITED_FIELDS.find((name) => name === issue.path[0])
            if (field) form.setError(field, { message: issue.message })
        })
        if (!EDITOR_DRAFT_SCHEMA.safeParse(values).success) return { kind: 'invalid' }

        return { kind: 'incomplete', fields: [...new Set(parsed.error.issues.flatMap((issue) => issue.path.slice(0, 1).filter(isRequiredField)))] }
    }

    const clearSaveProblem = () =>
        setProblem((current) => (isDraftProblem(current) || (current?.kind === 'error' && current.intent === 'save') ? null : current))

    const blockForConflict = (intent: ConflictIntent) => {
        isBlockedRef.current = true
        clearAutosaveTimers()
        writeBackupNow()
        setProblem({ kind: 'conflict', intent })
    }

    const holdUnconfirmedCreate = () => {
        isBlockedRef.current = true
        clearAutosaveTimers()
        writeBackupNow()
        setProblem({ kind: 'unconfirmed' })
    }

    const failSave = (code: ApiFailureCode): SaveOutcome => {
        if (code === 'BLOG_POST_CONFLICT') {
            blockForConflict('save')
            return { status: 'conflict' }
        }

        setProblem({ kind: 'error', intent: 'save', code, isExplicit: false })
        return { status: 'failed', code }
    }

    const saveOnce = async (values: EditorFormValues, isForced: boolean): Promise<SaveOutcome> => {
        const draftProblem = reportDraftErrors(values, isStrictDraft())
        if (draftProblem) {
            setProblem(draftProblem)
            return { status: 'invalid', problem: draftProblem }
        }

        const { postId, revision } = savedRef.current

        if (postId === null) {
            const result = await runEditorAction(() => createPostAction({ ...values }))
            if (!result.ok && UNCONFIRMED_CREATE_CODES.has(result.code)) {
                holdUnconfirmedCreate()
                return { status: 'unconfirmed' }
            }
            if (!result.ok) return failSave(result.code)

            const savedAt = new Date().toISOString()
            updateSaved({ ...result.data, createdAt: savedAt, updatedAt: savedAt, isPublicHidden: values.isHide })
            EDITOR_BACKUP_STORAGE.remove(null)
            window.history.replaceState(null, '', EDITOR_PATH.EDIT(result.data.postId))
            markSaved(values, savedAt)
            writeHandoff()
            clearSaveProblem()
            return { status: 'saved' }
        }

        const result = await runEditorAction(() =>
            savePostDraftAction(postId, { ...values, revision: revision ?? NEW_POST_REVISION, force: isForced }),
        )
        if (!result.ok) return failSave(result.code)

        const { target, savedAt } = result.data
        updateSaved(
            target === 'draft'
                ? { revision: result.data.revision, status: 'published', hasDraft: true, draftSavedAt: savedAt }
                : { revision: result.data.revision, updatedAt: savedAt, isPublicHidden: values.isHide },
        )
        markSaved(values, savedAt)
        clearSaveProblem()
        return { status: 'saved' }
    }

    const shouldSave = (values: EditorFormValues, isForced: boolean) => {
        if (savedRef.current.postId === null) return hasEditorContent(values)

        return isForced || !isSameEditorValues(values, lastSavedValuesRef.current)
    }

    const runSaveLoop = async (isForced: boolean): Promise<SaveOutcome> => {
        hasPendingSaveRef.current = false
        const values = form.getValues()
        if (!shouldSave(values, isForced)) return { status: 'skipped' }

        const outcome = await saveOnce(values, isForced)
        if (outcome.status === 'saved' && hasPendingSaveRef.current) return runSaveLoop(false)

        return outcome
    }

    const requestSave = (isForced = false) => {
        if (saveRunRef.current) {
            hasPendingSaveRef.current = true
            return saveRunRef.current
        }

        clearAutosaveTimers()
        setIsSaving(true)
        const run = (async () => {
            try {
                return await runSaveLoop(isForced)
            } finally {
                saveRunRef.current = null
                setIsSaving(false)
            }
        })()
        saveRunRef.current = run

        return run
    }

    const scheduleRetry = () => {
        clearTimer(retryTimerRef)
        retryTimerRef.current = setTimeout(() => void flushAutosave(), AUTOSAVE_RETRY_MS)
    }

    const flushAutosave = async () => {
        clearAutosaveTimers()
        if (isBlockedRef.current || operationRef.current) return

        const outcome = await requestSave()
        if (outcome.status === 'failed') scheduleRetry()
    }

    const scheduleAutosave = () => {
        if (isBlockedRef.current || operationRef.current) return
        if (savedRef.current.postId === null && !hasEditorContent(form.getValues())) return

        clearTimer(debounceTimerRef)
        debounceTimerRef.current = setTimeout(() => void flushAutosave(), AUTOSAVE_DEBOUNCE_MS)
        if (!maxIntervalTimerRef.current) maxIntervalTimerRef.current = setTimeout(() => void flushAutosave(), AUTOSAVE_MAX_INTERVAL_MS)
    }

    const handleValuesChange = () => {
        const values = form.getValues()
        if (backupOfferBaseValuesRef.current && !isSameEditorValues(values, backupOfferBaseValuesRef.current)) {
            backupOfferBaseValuesRef.current = null
            setBackupOffer((current) => current && { ...current, isInputStarted: true })
        }
        const isChanged = !isSameEditorValues(values, lastSavedValuesRef.current)
        setIsDirty(isChanged)
        writeHandoff()
        if (hasInvalidDraftRef.current) {
            const draftProblem = reportDraftErrors(values, isStrictDraft())
            if (draftProblem) setProblem((current) => (isDraftProblem(current) ? draftProblem : current))
        }

        if (!isChanged) {
            clearTimer(debounceTimerRef)
            clearTimer(maxIntervalTimerRef)
            clearTimer(backupTimerRef)
            return
        }

        clearTimer(backupTimerRef)
        backupTimerRef.current = setTimeout(writeBackupNow, BACKUP_DEBOUNCE_MS)
        scheduleAutosave()
    }

    const runExclusive = async (nextOperation: EditorOperation, task: () => Promise<boolean>) => {
        if (operationRef.current) return false

        operationRef.current = nextOperation
        setOperation(nextOperation)
        clearAutosaveTimers()

        try {
            await saveRunRef.current
            return await task()
        } finally {
            operationRef.current = null
            setOperation(null)
            if (!isSameEditorValues(form.getValues(), lastSavedValuesRef.current)) scheduleAutosave()
        }
    }

    const focusTabWithError = (fieldNames: readonly string[]) =>
        setActiveTab(fieldNames.some((name) => WRITE_TAB_FIELDS.has(name)) ? 'write' : 'settings')

    const requestSaveNow = async () => {
        const isCreate = savedRef.current.postId === null
        if (isCreate && !hasEditorContent(form.getValues())) {
            toast.error(EDITOR_TOAST.EMPTY_DRAFT)
            return
        }
        if (isBlockedRef.current) return

        await runExclusive('save', async () => {
            const outcome = await requestSave()

            if (outcome.status === 'saved') toast.success(isCreate ? EDITOR_TOAST.CREATED : EDITOR_TOAST.UPDATED)
            if (outcome.status === 'skipped') toast(EDITOR_TOAST.NOTHING_TO_SAVE)
            if (outcome.status === 'unconfirmed') toast.error(EDITOR_TOAST.CREATE_UNCONFIRMED)
            if (outcome.status === 'invalid' && outcome.problem.kind === 'invalid') toast.error(EDITOR_TOAST.INVALID_DRAFT)
            if (outcome.status === 'invalid' && outcome.problem.kind === 'incomplete') {
                const description = outcome.problem.fields.map((field) => EDITOR_REQUIRED_FIELD_LABEL[field]).join(', ')
                toast.error(EDITOR_TOAST.INCOMPLETE_SCHEDULED, { description })
            }
            if (outcome.status === 'invalid') focusTabWithError(Object.keys(form.formState.errors))
            if (outcome.status === 'failed') {
                setProblem({ kind: 'error', intent: 'save', code: outcome.code, isExplicit: true })
                toast.error(isCreate ? EDITOR_TOAST.CREATE_FAILED : EDITOR_TOAST.UPDATE_FAILED)
            }

            return outcome.status === 'saved' || outcome.status === 'skipped'
        })
    }

    const applyPublishResult = (values: EditorFormValues, isCreate: boolean, result: PublishResult) => {
        if (!result.ok) {
            if (result.code === 'BLOG_POST_CONFLICT') {
                blockForConflict('publish')
                return false
            }
            if (isCreate && UNCONFIRMED_CREATE_CODES.has(result.code)) {
                holdUnconfirmedCreate()
                toast.error(EDITOR_TOAST.CREATE_UNCONFIRMED)
                return false
            }

            setProblem({ kind: 'error', intent: 'publish', code: result.code, isExplicit: true })
            toast.error(isCreate ? EDITOR_TOAST.CREATE_FAILED : EDITOR_TOAST.UPDATE_FAILED)
            return false
        }

        const { postId, status, publishedAt, revision } = result.data
        const savedAt = new Date().toISOString()
        updateSaved({
            postId,
            status,
            publishedAt,
            revision,
            hasDraft: false,
            draftSavedAt: null,
            isPublicHidden: values.isHide,
            createdAt: savedRef.current.createdAt ?? savedAt,
            updatedAt: savedAt,
        })
        if (isCreate) {
            EDITOR_BACKUP_STORAGE.remove(null)
            window.history.replaceState(null, '', EDITOR_PATH.EDIT(postId))
        }
        markSaved(values, savedAt)
        publicValuesRef.current = values
        isBlockedRef.current = false
        setProblem(null)
        setIsDraftStale(false)
        scheduleRef.current = createInitialSchedule({ status, publishedAt })
        setScheduleState(scheduleRef.current)
        writeHandoff()

        if (status === 'scheduled' && publishedAt) {
            toast.success(EDITOR_TOAST.SCHEDULED, { description: `${formatDateTime(publishedAt)} ${KST_LABEL}` })
            return true
        }

        toast.success(isCreate ? EDITOR_TOAST.CREATED : EDITOR_TOAST.UPDATED)
        return true
    }

    const publish = async (isForced: boolean) => {
        settleElapsedSchedule()
        const { status } = savedRef.current
        const currentSchedule = scheduleRef.current
        const isScheduling = status !== 'published' && currentSchedule.mode === 'schedule'
        const nextScheduleError = isScheduling ? validateSchedule(currentSchedule, Date.now()) : null

        setScheduleError(nextScheduleError)
        if (nextScheduleError) {
            setActiveTab('settings')
            return false
        }

        const publishedAt = resolvePublishedAt(status, currentSchedule)

        return runExclusive('publish', async () => {
            writeHandoff()
            const values = form.getValues()
            const { postId, revision } = savedRef.current

            if (postId === null) {
                return applyPublishResult(values, true, await runEditorAction(() => createPostAction({ ...values, isPublished: true, publishedAt })))
            }

            return applyPublishResult(
                values,
                false,
                await runEditorAction(() =>
                    publishPostAction(postId, { content: values, publishedAt, revision: revision ?? NEW_POST_REVISION, force: isForced }),
                ),
            )
        })
    }

    const requestPublish = () =>
        void form.handleSubmit(
            () => publish(false),
            (errors) => focusTabWithError(Object.keys(errors)),
        )()

    const unpublish = async (isForced: boolean) =>
        runExclusive('unpublish', async () => {
            settleElapsedSchedule()
            const values = form.getValues()
            const { postId, revision, status, publishedAt } = savedRef.current
            if (postId === null) return false
            if (reportDraftErrors(values, false)) {
                toast.error(EDITOR_TOAST.INVALID_DRAFT)
                focusTabWithError(Object.keys(form.formState.errors))
                return false
            }

            writeHandoff()
            const result = await runEditorAction(() =>
                unpublishPostAction(postId, { content: values, revision: revision ?? NEW_POST_REVISION, force: isForced }),
            )

            if (!result.ok) {
                if (result.code === 'BLOG_POST_CONFLICT') {
                    blockForConflict('unpublish')
                    return false
                }

                setProblem({ kind: 'error', intent: 'unpublish', code: result.code, isExplicit: true })
                toast.error(EDITOR_TOAST.UPDATE_FAILED)
                return false
            }

            const savedAt = new Date().toISOString()
            const wasScheduled = status === 'scheduled'
            updateSaved({
                status: 'draft',
                publishedAt: wasScheduled ? null : publishedAt,
                revision: result.data.revision,
                hasDraft: false,
                draftSavedAt: null,
                isPublicHidden: values.isHide,
                updatedAt: savedAt,
            })
            markSaved(values, savedAt)
            publicValuesRef.current = values
            isBlockedRef.current = false
            setProblem(null)
            setIsDraftStale(false)
            scheduleRef.current = { ...scheduleRef.current, mode: 'now' }
            setScheduleState(scheduleRef.current)
            writeHandoff()
            toast.success(wasScheduled ? EDITOR_TOAST.SCHEDULE_CANCELED : EDITOR_TOAST.UNPUBLISHED)
            return true
        })

    const requestDiscardDraft = async () =>
        runExclusive('discard', async () => {
            const { postId } = savedRef.current
            if (postId === null) return false

            const result = await runEditorAction(() => discardPostDraftAction(postId))
            if (!result.ok) {
                setProblem({ kind: 'error', intent: 'discard', code: result.code, isExplicit: true })
                toast.error(EDITOR_TOAST.DISCARD_FAILED)
                return false
            }

            const latest = await loadLatestSnapshot(postId)
            if (!latest) {
                updateSaved({ revision: result.data.revision, hasDraft: false, draftSavedAt: null })
                setIsDraftStale(false)
                isBlockedRef.current = true
                clearAutosaveTimers()
                writeBackupNow()
                setProblem({ kind: 'error', intent: 'reload', code: 'NETWORK', isExplicit: true })
                toast.error(EDITOR_TOAST.RELOAD_FAILED)
                return true
            }

            applySnapshot(latest)
            EDITOR_BACKUP_STORAGE.remove(postId)
            isBlockedRef.current = false
            setProblem(null)
            toast.success(EDITOR_TOAST.DRAFT_DISCARDED)
            return true
        })

    const reloadLatest = async () =>
        runExclusive('reload', async () => {
            const { postId } = savedRef.current
            if (postId === null) return false

            writeBackupNow()
            const latest = await loadLatestSnapshot(postId)
            if (!latest) {
                setProblem((current) => current ?? { kind: 'error', intent: 'reload', code: 'NETWORK', isExplicit: true })
                toast.error(EDITOR_TOAST.RELOAD_FAILED)
                return false
            }

            applySnapshot(latest)
            isBlockedRef.current = false
            setProblem(null)
            toast.success(EDITOR_TOAST.RELOADED)
            return true
        })

    const forceSave = async () => {
        const outcome = await requestSave(true)
        if (outcome.status === 'failed') scheduleRetry()
    }

    const overwriteConflict = () => {
        if (problem?.kind !== 'conflict') return

        isBlockedRef.current = false
        setProblem(null)
        if (problem.intent === 'publish') {
            void publish(true)
            return
        }
        if (problem.intent === 'unpublish') {
            void unpublish(true)
            return
        }

        void forceSave()
    }

    const retryProblem = () => {
        if (problem?.kind !== 'error') return

        const retryByIntent = {
            save: requestSaveNow,
            publish: requestPublish,
            unpublish: () => unpublish(false),
            discard: requestDiscardDraft,
            reload: reloadLatest,
        } as const satisfies Record<EditorOperation, () => unknown>

        setProblem(null)
        void retryByIntent[problem.intent]()
    }

    const dismissProblem = () => setProblem((current) => (isPinnedProblem(current) ? current : null))

    const retryUnconfirmedCreate = () => {
        if (problem?.kind !== 'unconfirmed') return

        isBlockedRef.current = false
        setProblem(null)
        void requestSaveNow()
    }

    const restoreBackup = () => {
        if (!backupOffer || backupOffer.isInputStarted) return

        backupOfferBaseValuesRef.current = null
        form.reset(backupOffer.values, { keepDefaultValues: true, keepFieldsRef: true })
        setBackupOffer(null)
        handleValuesChange()
        toast.success(EDITOR_TOAST.RESTORED)
    }

    const copyBackup = async () => {
        if (!backupOffer) return

        try {
            await navigator.clipboard.writeText(`${backupOffer.values.title}\n\n${backupOffer.values.description}`)
            toast.success(EDITOR_TOAST.BACKUP_COPIED)
        } catch {
            toast.error(EDITOR_TOAST.BACKUP_COPY_FAILED)
        }
    }

    const dismissBackup = () => {
        if (!backupOffer) return

        backupOfferBaseValuesRef.current = null
        if (EDITOR_BACKUP_STORAGE.read(backupOffer.postId)?.savedAt === backupOffer.savedAt) EDITOR_BACKUP_STORAGE.remove(backupOffer.postId)
        setBackupOffer(null)
    }

    const markDeleted = () => {
        isBlockedRef.current = true
        clearAutosaveTimers()
        clearTimer(backupTimerRef)
        lastSavedValuesRef.current = form.getValues()
        setIsDirty(false)
        EDITOR_BACKUP_STORAGE.remove(savedRef.current.postId)
        EDITOR_HANDOFF_STORE.clear(savedRef.current.postId)
    }

    const isLeaveGuarded = isDirty || isSaving || operation !== null

    useEffect(() => form.subscribe({ formState: { values: true }, callback: handleValuesChange }), [form])

    useEffect(() => {
        const backup = EDITOR_BACKUP_STORAGE.read(initialSnapshot.saved.postId)
        const serverSavedAt = initialSnapshot.serverSavedAt
        if (!backup || isSameEditorValues(backup.values, form.getValues())) return
        if (serverSavedAt && Date.parse(backup.savedAt) <= Date.parse(serverSavedAt)) return
        if (initialSnapshot.saved.postId === null && !hasEditorContent(backup.values)) return

        backupOfferBaseValuesRef.current = form.getValues()
        setBackupOffer({ ...backup, postId: initialSnapshot.saved.postId, isInputStarted: false })
    }, [form, initialSnapshot])

    useEffect(() => {
        if (mode === 'edit') EDITOR_HANDOFF_STORE.clear(initialSnapshot.saved.postId)
        if (handoff) handleValuesChange()

        return () => {
            const hasUnsavedInput = backupTimerRef.current !== null || debounceTimerRef.current !== null || maxIntervalTimerRef.current !== null
            if (hasUnsavedInput) {
                writeHandoff()
                writeBackupNow()
            }
            clearTimer(debounceTimerRef)
            clearTimer(maxIntervalTimerRef)
            clearTimer(retryTimerRef)
        }
    }, [mode, initialSnapshot, handoff])

    useEffect(() => {
        if (saved.status !== 'scheduled' || saved.publishedAt === null) return

        const publishAt = Date.parse(saved.publishedAt)
        const timerRef: TimerRef = { current: null }
        const waitForPublishAt = () => {
            const remainingMs = publishAt - Date.now()
            if (remainingMs <= 0) {
                settleElapsedSchedule()
                return
            }
            timerRef.current = setTimeout(waitForPublishAt, Math.min(remainingMs, MAX_TIMEOUT_MS))
        }

        waitForPublishAt()
        return () => clearTimer(timerRef)
    }, [saved.status, saved.publishedAt])

    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'hidden') void flushAutosave()
        }

        document.addEventListener('visibilitychange', handleVisibilityChange)
        return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
    }, [])

    useEffect(() => {
        if (!isLeaveGuarded) return

        const handleBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault()
        window.addEventListener('beforeunload', handleBeforeUnload)

        return () => window.removeEventListener('beforeunload', handleBeforeUnload)
    }, [isLeaveGuarded])

    return {
        saved,
        operation,
        isSaving,
        isDirty,
        lastSavedAt,
        problem,
        isDraftStale,
        backupOffer,
        activeTab,
        setActiveTab,
        schedule,
        setSchedule,
        scheduleError,
        writeHandoff,
        requestSaveNow: () => void requestSaveNow(),
        requestPublish,
        requestUnpublish: () => unpublish(false),
        requestDiscardDraft,
        reloadLatest: () => void reloadLatest(),
        overwriteConflict,
        retryProblem,
        dismissProblem,
        retryUnconfirmedCreate,
        keepStaleDraft: () => setIsDraftStale(false),
        restoreBackup,
        copyBackup: () => void copyBackup(),
        dismissBackup,
        markDeleted,
    }
}
