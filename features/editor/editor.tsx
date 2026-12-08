'use client'

import { Bold, Code, Image, Italic, Link, Redo, Strikethrough, Underline, Undo } from 'lucide-react'
import { useState, type FC, type RefObject } from 'react'
import { flushSync } from 'react-dom'
import { EditorButton } from './editor-button'
import { useContentEditable } from './hooks/use-content-editable'
import { useHistory } from './hooks/use-history'
import { useImageUpload } from './hooks/use-image-upload'
import { useKeyboardHandler } from './hooks/use-keyboard-handler'
import { useLink } from './hooks/use-link'
import { useShortcuts } from './hooks/use-shortcuts'
import { useWrapSelection } from './hooks/use-wrap-selection'
import { detectMarkdownStyle, type MarkdownStyles } from './utils/detect-markdown-style'
import { getCursorPosition } from './utils/get-cursor-position'

const TOOLBAR_CLASS =
    'flex h-9 shrink-0 items-stretch overflow-x-auto overflow-y-hidden border-b border-border bg-muted/30 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
const EDITABLE_SCROLL_CLASS = 'min-h-0 flex-1 overflow-y-auto bg-background [scrollbar-color:var(--sp-border)_transparent] [scrollbar-width:thin]'

type EditorProps = {
    content: string
    setContent: (content: string) => void
    postId?: string
}

export const Editor: FC<EditorProps> = ({ content, setContent, postId }) => {
    const [styles, setStyles] = useState<MarkdownStyles>({
        isBold: false,
        isItalic: false,
        isUnderline: false,
        isStrikethrough: false,
        isCode: false,
        isLink: false,
    })
    const [isComposing, setIsComposing] = useState(false)

    const { addToHistory, handleUndo, handleRedo, handleKeyboardShortcuts } = useHistory(content)

    const updateCursorStyles = () => {
        if (!editorRef.current) return

        const position = getCursorPosition(editorRef.current)
        const text = editorRef.current.innerText
        const detectedStyles = detectMarkdownStyle(text, position)

        setStyles(detectedStyles)
    }

    const { editorRef, handleInput, handleBlur, handlePaste } = useContentEditable({
        content,
        onContentChange: setContent,
        onHistoryAdd: addToHistory,
        onCursorUpdate: updateCursorStyles,
    })

    const handleCompositionStart = () => {
        setIsComposing(true)
    }

    const handleCompositionEnd = () => {
        setIsComposing(false)

        if (editorRef.current) {
            const text = editorRef.current.innerText
            setContent(text)
            updateCursorStyles()
        }
    }

    const { wrapSelection } = useWrapSelection(editorRef as RefObject<HTMLDivElement>, (text) => {
        flushSync(() => {
            setContent(text)
            addToHistory(text, true)
        })
        updateCursorStyles()
    })

    const { handleLink } = useLink(editorRef as RefObject<HTMLDivElement>, (text) => {
        flushSync(() => {
            setContent(text)
            addToHistory(text, true)
        })
        updateCursorStyles()
    })

    const handleUndoClick = () => {
        const text = handleUndo()
        if (text !== null) {
            setContent(text)
            if (editorRef.current) {
                editorRef.current.innerText = text
            }
        }
    }

    const handleRedoClick = () => {
        const text = handleRedo()
        if (text !== null) {
            setContent(text)
            if (editorRef.current) {
                editorRef.current.innerText = text
            }
        }
    }

    const { handleKeyDown, handleKeyUp, handleClick } = useKeyboardHandler({
        editorRef: editorRef as RefObject<HTMLDivElement>,
        onContentChange: setContent,
        onCursorUpdate: updateCursorStyles,
        onUndo: handleUndoClick,
        onRedo: handleRedoClick,
        onHistoryAdd: addToHistory,
        handleKeyboardShortcuts,
        isComposing,
    })

    const handleShortcutKeyDown = useShortcuts({
        onBold: () => wrapSelection('**', '**', styles.isBold),
        onItalic: () => wrapSelection('*', '*', styles.isItalic),
        onUnderline: () => wrapSelection('<u>', '</u>', styles.isUnderline),
        onStrikethrough: () => wrapSelection('~~', '~~', styles.isStrikethrough),
        isComposing,
    })

    const { fileInputRef, handleFileSelect, handleImageButtonClick, isUploading } = useImageUpload({
        editorRef: editorRef as RefObject<HTMLDivElement>,
        onImageInsert: (text) => {
            flushSync(() => {
                setContent(text)
                addToHistory(text, true)
            })
            updateCursorStyles()
        },
    })

    const handleCombinedKeyDown = (e: React.KeyboardEvent) => {
        handleShortcutKeyDown(e.nativeEvent)

        handleKeyDown(e)
    }

    return (
        <div data-slot='editor' className='flex min-h-0 flex-1 flex-col'>
            <div role='toolbar' aria-label='서식 도구' className={TOOLBAR_CLASS}>
                <EditorButton icon={Undo} label='실행 취소' shortcut='Ctrl/⌘+Z' onClick={handleUndoClick} />
                <EditorButton icon={Redo} label='다시 실행' shortcut='Ctrl/⌘+Y' onClick={handleRedoClick} />
                <EditorButton
                    icon={Bold}
                    label='굵게'
                    shortcut='Ctrl/⌘+B'
                    onClick={() => wrapSelection('**', '**', styles.isBold)}
                    isActive={styles.isBold}
                />
                <EditorButton
                    icon={Italic}
                    label='기울임'
                    shortcut='Ctrl/⌘+I'
                    onClick={() => wrapSelection('*', '*', styles.isItalic)}
                    isActive={styles.isItalic}
                />
                <EditorButton
                    icon={Underline}
                    label='밑줄'
                    shortcut='Ctrl/⌘+U'
                    onClick={() => wrapSelection('<u>', '</u>', styles.isUnderline)}
                    isActive={styles.isUnderline}
                />
                <EditorButton
                    icon={Strikethrough}
                    label='취소선'
                    shortcut='Ctrl/⌘+D'
                    onClick={() => wrapSelection('~~', '~~', styles.isStrikethrough)}
                    isActive={styles.isStrikethrough}
                />
                <EditorButton icon={Code} label='코드' onClick={() => wrapSelection('```', '```', styles.isCode)} isActive={styles.isCode} />
                <EditorButton icon={Link} label='링크' onClick={handleLink} isActive={styles.isLink} />
                <EditorButton icon={Image} label='이미지 업로드' onClick={handleImageButtonClick} disabled={isUploading} />
            </div>
            <input ref={fileInputRef} type='file' accept='image/*' onChange={handleFileSelect} className='hidden' />
            <div className={EDITABLE_SCROLL_CLASS}>
                <div
                    ref={editorRef}
                    role='textbox'
                    aria-multiline='true'
                    aria-label='마크다운 편집기'
                    contentEditable
                    suppressContentEditableWarning
                    className='min-h-full w-full p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap text-foreground focus-visible:-outline-offset-1'
                    onInput={handleInput}
                    onBlur={handleBlur}
                    onKeyDown={handleCombinedKeyDown}
                    onKeyUp={handleKeyUp}
                    onPaste={handlePaste}
                    onClick={handleClick}
                    onCompositionStart={handleCompositionStart}
                    onCompositionEnd={handleCompositionEnd}
                />
            </div>
        </div>
    )
}
