import { useRef, useState } from 'react'
import { HISTORY_DEBOUNCE_MS, HISTORY_LIMIT } from '@features/editor/editor.constant'

type HistoryStack = { entries: readonly string[]; index: number }
type PendingCommit = { text: string; timer: ReturnType<typeof setTimeout> }

const toFlags = ({ entries, index }: HistoryStack) => ({ canUndo: index > 0, canRedo: index < entries.length - 1 })

export const useEditorHistory = (initialText: string) => {
    const stackRef = useRef<HistoryStack>({ entries: [initialText], index: 0 })
    const pendingRef = useRef<PendingCommit | null>(null)

    const [flags, setFlags] = useState({ canUndo: false, canRedo: false })

    const updateStack = (stack: HistoryStack) => {
        stackRef.current = stack
        setFlags(toFlags(stack))
    }

    const pushEntry = (text: string) => {
        const { entries, index } = stackRef.current
        if (text === entries[index]) return

        const nextEntries = [...entries.slice(0, index + 1), text].slice(-HISTORY_LIMIT)
        updateStack({ entries: nextEntries, index: nextEntries.length - 1 })
    }

    const flushPending = () => {
        const pending = pendingRef.current
        if (!pending) return

        clearTimeout(pending.timer)
        pendingRef.current = null
        pushEntry(pending.text)
    }

    const commit = (text: string) => {
        flushPending()
        pushEntry(text)
    }

    const schedule = (text: string) => {
        if (pendingRef.current) clearTimeout(pendingRef.current.timer)

        const timer = setTimeout(() => {
            pendingRef.current = null
            pushEntry(text)
        }, HISTORY_DEBOUNCE_MS)
        pendingRef.current = { text, timer }
    }

    const step = (direction: -1 | 1) => {
        flushPending()

        const { entries, index } = stackRef.current
        const nextIndex = index + direction
        const entry = entries[nextIndex]
        if (entry === undefined) return null

        updateStack({ entries, index: nextIndex })

        return entry
    }

    return { ...flags, commit, schedule, undo: () => step(-1), redo: () => step(1) }
}
