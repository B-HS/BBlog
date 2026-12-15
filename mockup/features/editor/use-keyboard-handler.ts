import type { KeyboardEvent, RefObject } from 'react'
import { TAB_INDENT } from '@features/editor/editor.constant'
import type { TextEdit, TextSelection } from '@features/editor/editor.type'
import { isMacPlatform } from '@features/editor/is-mac-platform'
import { replaceSelection } from '@features/editor/replace-selection'

type UseKeyboardHandlerProps = {
    isComposingRef: RefObject<boolean>
    readText: () => string
    readSelection: () => TextSelection
    applyEdit: (edit: TextEdit) => void
    onUndo: () => void
    onRedo: () => void
    onBold: () => void
    onItalic: () => void
    onStrikethrough: () => void
}

export const useKeyboardHandler = ({
    isComposingRef,
    readText,
    readSelection,
    applyEdit,
    onUndo,
    onRedo,
    onBold,
    onItalic,
    onStrikethrough,
}: UseKeyboardHandlerProps) => {
    const shortcuts: Partial<Record<string, () => void>> = { b: onBold, i: onItalic, d: onStrikethrough }

    const insertAtSelection = (event: KeyboardEvent<HTMLDivElement>, insertion: string) => {
        event.preventDefault()
        applyEdit(replaceSelection(readText(), readSelection(), insertion))
    }

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (isComposingRef.current || event.nativeEvent.isComposing) return

        const key = event.key.toLowerCase()
        const hasHistoryModifier = event.metaKey || event.ctrlKey

        if (hasHistoryModifier && key === 'z') {
            event.preventDefault()
            const historyAction = event.shiftKey ? onRedo : onUndo
            historyAction()
            return
        }

        if (hasHistoryModifier && key === 'y') {
            event.preventDefault()
            onRedo()
            return
        }

        const hasFormatModifier = isMacPlatform() ? event.metaKey : event.ctrlKey
        const shortcut = hasFormatModifier && !event.shiftKey && !event.altKey ? shortcuts[key] : undefined

        if (shortcut) {
            event.preventDefault()
            shortcut()
            return
        }

        if (event.key === 'Enter') {
            insertAtSelection(event, '\n')
            return
        }

        if (event.key === 'Tab' && !event.shiftKey && !hasHistoryModifier && !event.altKey) insertAtSelection(event, TAB_INDENT)
    }

    return { handleKeyDown }
}
