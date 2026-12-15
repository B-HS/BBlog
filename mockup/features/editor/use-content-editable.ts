import { useEffect, useRef, type ClipboardEvent } from 'react'
import { clampSelection } from '@features/editor/clamp-selection'
import type { TextEdit, TextSelection } from '@features/editor/editor.type'
import { getSelectionOffsets } from '@features/editor/get-selection-offsets'
import { readEditorText } from '@features/editor/read-editor-text'
import { replaceSelection } from '@features/editor/replace-selection'
import { setSelectionOffsets } from '@features/editor/set-selection-offsets'
import type { useEditorHistory } from '@features/editor/use-editor-history'
import { writeEditorText } from '@features/editor/write-editor-text'

type UseContentEditableProps = {
    value: string
    onChange: (text: string) => void
    history: Pick<ReturnType<typeof useEditorHistory>, 'commit' | 'schedule'>
    onCaretChange: (text: string, offset: number) => void
}

type ApplyEditOptions = { shouldRecord?: boolean; shouldFocus?: boolean }

export const useContentEditable = ({ value, onChange, history, onCaretChange }: UseContentEditableProps) => {
    const editorRef = useRef<HTMLDivElement>(null)
    const isComposingRef = useRef(false)
    const selectionRef = useRef<TextSelection>({ start: value.length, end: value.length })

    const readText = () => (editorRef.current ? readEditorText(editorRef.current) : value)

    const readSelection = () => {
        const offsets = editorRef.current ? getSelectionOffsets(editorRef.current) : null
        selectionRef.current = clampSelection(readText(), offsets ?? selectionRef.current)

        return selectionRef.current
    }

    const applyEdit = ({ text, selection }: TextEdit, { shouldRecord = true, shouldFocus = true }: ApplyEditOptions = {}) => {
        const root = editorRef.current
        const nextSelection = clampSelection(text, selection)

        if (root) {
            const isFocused = document.activeElement === root
            writeEditorText(root, text)

            if (shouldFocus || isFocused) {
                if (!isFocused) root.focus({ preventScroll: true })
                setSelectionOffsets(root, nextSelection)
            }
        }

        selectionRef.current = nextSelection
        onChange(text)
        onCaretChange(text, nextSelection.start)
        if (shouldRecord) history.commit(text)
    }

    const handleInput = () => {
        const text = readText()
        const { start } = readSelection()
        onChange(text)
        onCaretChange(text, start)
        if (!isComposingRef.current) history.schedule(text)
    }

    const handleCaretMove = () => onCaretChange(readText(), readSelection().start)

    const handleBlur = () => history.commit(readText())

    const handlePaste = (event: ClipboardEvent<HTMLDivElement>) => {
        event.preventDefault()

        const pastedText = event.clipboardData.getData('text/plain').replaceAll('\r\n', '\n')
        if (!pastedText) return

        applyEdit(replaceSelection(readText(), readSelection(), pastedText))
    }

    const handleCompositionStart = () => {
        isComposingRef.current = true
    }

    const handleCompositionEnd = () => {
        isComposingRef.current = false
        handleInput()
    }

    useEffect(() => {
        const root = editorRef.current
        if (!root || readEditorText(root) === value) return

        writeEditorText(root, value)
    }, [value])

    return {
        editorRef,
        isComposingRef,
        readText,
        readSelection,
        applyEdit,
        handleInput,
        handleCaretMove,
        handleBlur,
        handlePaste,
        handleCompositionStart,
        handleCompositionEnd,
    }
}
