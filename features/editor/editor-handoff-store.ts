import { HANDOFF_TTL_MS } from '@features/editor/editor.constant'
import type { EditorHandoff } from '@features/editor/editor.type'

const handoffRef: { current: EditorHandoff | null } = { current: null }

/**
 * Carries the live input of a `/write` editor into the `/edit/{id}` editor that replaces it.
 * After the first save the address becomes `/edit/{id}`, so the next Server Action that revalidates re-renders that route
 * and React mounts a new editor. The new editor reads the newest values here instead of losing what was typed.
 */
export const EDITOR_HANDOFF_STORE = {
    write: (handoff: EditorHandoff) => {
        handoffRef.current = handoff
    },
    peek: (postId: number, now: number) => {
        const handoff = handoffRef.current
        if (!handoff || handoff.postId !== postId || now - handoff.writtenAt > HANDOFF_TTL_MS) return null

        return handoff
    },
    clear: (postId: number | null) => {
        if (handoffRef.current?.postId === postId) handoffRef.current = null
    },
} as const
