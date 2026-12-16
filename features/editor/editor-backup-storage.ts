import { z } from 'zod'
import { isoDateStringSchema } from '@lib/api/api-response.schema'
import { EDITOR_BACKUP_KEY_PREFIX, NEW_POST_BACKUP_KEY } from '@features/editor/editor.constant'
import type { EditorBackup } from '@features/editor/editor.type'
import { EDITOR_DRAFT_SCHEMA } from '@features/editor/editor-draft.schema'

const editorBackupSchema = z.object({ values: EDITOR_DRAFT_SCHEMA, savedAt: isoDateStringSchema })

const toStorageKey = (postId: number | null) => `${EDITOR_BACKUP_KEY_PREFIX}${postId ?? NEW_POST_BACKUP_KEY}`

const parseBackup = (raw: string | null) => {
    if (!raw) return null

    try {
        const parsed = editorBackupSchema.safeParse(JSON.parse(raw))
        return parsed.success ? parsed.data : null
    } catch {
        return null
    }
}

/**
 * Keeps the editor input in `localStorage` (`bblog:editor-backup:{postId | new}`) so a failed save survives a reload.
 * Every call swallows storage errors (private mode, full quota), because the backup is a safety net, not a requirement.
 */
export const EDITOR_BACKUP_STORAGE = {
    read: (postId: number | null) => {
        try {
            return parseBackup(window.localStorage.getItem(toStorageKey(postId)))
        } catch {
            return null
        }
    },
    write: (postId: number | null, backup: EditorBackup) => {
        try {
            window.localStorage.setItem(toStorageKey(postId), JSON.stringify(backup))
        } catch {
            return
        }
    },
    remove: (postId: number | null) => {
        try {
            window.localStorage.removeItem(toStorageKey(postId))
        } catch {
            return
        }
    },
} as const
