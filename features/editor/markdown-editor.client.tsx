'use client'

import { useImperativeHandle, useState, type FC } from 'react'
import { Bold, ImagePlus, Italic, Link2, Redo2, SquareCode, Strikethrough, Undo2 } from 'lucide-react'
import { useController, useFormContext } from 'react-hook-form'
import { FieldError } from '@sharpening/shadcn/components/field'
import { Spinner } from '@sharpening/shadcn/components/spinner'
import { VirtualScroll } from '@sharpening/shadcn/components/virtual-scroll'
import { cn } from '@sharpening/shadcn/lib/cn'
import { createBlockInsertion } from '@features/editor/create-block-insertion'
import { createLinkMarkdown } from '@features/editor/create-link-markdown'
import { detectMarkdownStyle } from '@features/editor/detect-markdown-style'
import { EDITOR_ELEMENT_ID, EMPTY_MARKDOWN_STYLES } from '@features/editor/editor.constant'
import type { MarkdownStyles } from '@features/editor/editor.type'
import type { EditorFormValues } from '@features/editor/editor-form.schema'
import { EDITOR_LAYOUT_CLASS, EDITOR_TOOLBAR_CELL_CLASS } from '@features/editor/editor-layout-class.constant'
import { EditorToolbarButton } from '@features/editor/editor-toolbar-button.client'
import { getChangedRangeEnd } from '@features/editor/get-changed-range-end'
import { toggleCodeFence } from '@features/editor/toggle-code-fence'
import { toggleMarkdownWrap } from '@features/editor/toggle-markdown-wrap'
import { useContentEditable } from '@features/editor/use-content-editable'
import { useEditorHistory } from '@features/editor/use-editor-history'
import { useEditorSession } from '@features/editor/use-editor-session'
import { useImageUpload } from '@features/editor/use-image-upload'
import { useKeyboardHandler } from '@features/editor/use-keyboard-handler'
import { toEditorContent } from '@features/editor/to-editor-content'

const BODY_PLACEHOLDER = '마크다운으로 본문을 쓰세요'
const COUNT_LOCALE = 'ko-KR'
const COUNT_VALUE_CLASS_NAME = 'font-mono tabular-nums'

export const MarkdownEditor: FC = () => {
    const { control } = useFormContext<EditorFormValues>()
    const { field, fieldState } = useController({ control, name: 'description' })

    const [styles, setStyles] = useState<MarkdownStyles>(EMPTY_MARKDOWN_STYLES)
    const [initialContent] = useState(() => toEditorContent(field.value))
    const { bodyEditorRef, uploadImageFile } = useEditorSession()
    const history = useEditorHistory(field.value)
    const editable = useContentEditable({
        value: field.value,
        onChange: field.onChange,
        history,
        onCaretChange: (text, offset) => setStyles(detectMarkdownStyle(text, offset)),
    })

    const lineCount = field.value ? field.value.split('\n').length : 0
    const characterCount = field.value.length

    const applyWrap = (prefix: string, isActive: boolean) => {
        const edit = toggleMarkdownWrap(editable.readText(), editable.readSelection(), prefix, prefix, isActive)
        if (edit) editable.applyEdit(edit)
    }

    const handleBold = () => applyWrap('**', styles.isBold)
    const handleItalic = () => applyWrap('*', styles.isItalic)
    const handleStrikethrough = () => applyWrap('~~', styles.isStrikethrough)

    const handleCodeBlock = () => {
        const edit = toggleCodeFence(editable.readText(), editable.readSelection(), styles.isCode)
        if (edit) editable.applyEdit(edit)
    }

    const restoreHistoryEntry = (entry: string | null) => {
        if (entry === null) return

        const caret = getChangedRangeEnd(editable.readText(), entry)
        editable.applyEdit({ text: entry, selection: { start: caret, end: caret } }, { shouldRecord: false })
    }

    const handleUndo = () => restoreHistoryEntry(history.undo())
    const handleRedo = () => restoreHistoryEntry(history.redo())

    const insertBlock = (markdown: string) =>
        editable.applyEdit(createBlockInsertion(editable.readText(), editable.readSelection().end, markdown), { shouldFocus: false })

    const upload = useImageUpload({
        readText: editable.readText,
        readSelection: editable.readSelection,
        applyEdit: editable.applyEdit,
        uploadImageFile,
    })
    const { handleKeyDown } = useKeyboardHandler({
        isComposingRef: editable.isComposingRef,
        readText: editable.readText,
        readSelection: editable.readSelection,
        applyEdit: editable.applyEdit,
        onUndo: handleUndo,
        onRedo: handleRedo,
        onBold: handleBold,
        onItalic: handleItalic,
        onStrikethrough: handleStrikethrough,
    })
    useImperativeHandle(bodyEditorRef, () => ({ insertBlock, focus: () => editable.editorRef.current?.focus() }))

    return (
        <div data-slot='markdown-editor' className='flex min-h-0 flex-1 flex-col'>
            <input
                ref={upload.fileInputRef}
                type='file'
                accept='image/*'
                tabIndex={-1}
                aria-label='본문에 넣을 이미지 선택'
                onChange={upload.handleFileSelect}
                className='sr-only'
            />
            <div
                role='toolbar'
                aria-label='본문 서식'
                aria-controls={EDITOR_ELEMENT_ID.BODY}
                data-slot='markdown-editor-toolbar'
                className='flex h-9 shrink-0 items-stretch justify-between border-b border-border bg-muted/30'>
                <div className='flex shrink-0 items-stretch'>
                    <EditorToolbarButton
                        label='실행 취소'
                        shortcutKey='Z'
                        isDisabled={!history.canUndo}
                        onClick={handleUndo}
                        className={EDITOR_TOOLBAR_CELL_CLASS.RAIL}>
                        <Undo2 aria-hidden='true' />
                    </EditorToolbarButton>
                    <EditorToolbarButton
                        label='다시 실행'
                        shortcutKey='Z'
                        hasShiftModifier
                        isDisabled={!history.canRedo}
                        onClick={handleRedo}
                        className={EDITOR_TOOLBAR_CELL_CLASS.RAIL}>
                        <Redo2 aria-hidden='true' />
                    </EditorToolbarButton>
                    <EditorToolbarButton
                        label='굵게'
                        shortcutKey='B'
                        isActive={styles.isBold}
                        onClick={handleBold}
                        className={EDITOR_TOOLBAR_CELL_CLASS.RAIL}>
                        <Bold aria-hidden='true' />
                    </EditorToolbarButton>
                    <EditorToolbarButton
                        label='기울임'
                        shortcutKey='I'
                        isActive={styles.isItalic}
                        onClick={handleItalic}
                        className={EDITOR_TOOLBAR_CELL_CLASS.RAIL}>
                        <Italic aria-hidden='true' />
                    </EditorToolbarButton>
                    <EditorToolbarButton
                        label='취소선'
                        shortcutKey='D'
                        isActive={styles.isStrikethrough}
                        onClick={handleStrikethrough}
                        className={EDITOR_TOOLBAR_CELL_CLASS.NAV}>
                        <Strikethrough aria-hidden='true' />
                    </EditorToolbarButton>
                    <EditorToolbarButton
                        label='코드 블록'
                        isActive={styles.isCode}
                        onClick={handleCodeBlock}
                        className={EDITOR_TOOLBAR_CELL_CLASS.NAV}>
                        <SquareCode aria-hidden='true' />
                    </EditorToolbarButton>
                </div>
                <div className='flex shrink-0 items-stretch'>
                    <EditorToolbarButton
                        label='링크'
                        isActive={styles.isLink}
                        onClick={() => editable.applyEdit(createLinkMarkdown(editable.readText(), editable.readSelection()))}
                        className={EDITOR_TOOLBAR_CELL_CLASS.END_ICON}>
                        <Link2 aria-hidden='true' />
                    </EditorToolbarButton>
                    <EditorToolbarButton
                        label='이미지'
                        isDisabled={upload.isUploading}
                        onClick={upload.handleImageButtonClick}
                        className={EDITOR_TOOLBAR_CELL_CLASS.END_TEXT}>
                        {upload.isUploading ? <Spinner label='이미지 올리는 중' className='size-3.5' /> : <ImagePlus aria-hidden='true' />}
                        <span className='hidden sm:inline'>이미지</span>
                    </EditorToolbarButton>
                </div>
            </div>
            <VirtualScroll
                mode='container'
                className={cn('flex-1 bg-background', EDITOR_LAYOUT_CLASS.SCROLL)}
                viewportClassName={EDITOR_LAYOUT_CLASS.SCROLL_VIEWPORT}>
                <div className='relative flex min-h-96 shrink-0 grow flex-col lg:min-h-0'>
                    {!field.value && (
                        <span
                            aria-hidden='true'
                            className={cn(
                                'pointer-events-none absolute inset-s-3.5 top-3 font-mono text-sm leading-relaxed',
                                fieldState.invalid ? 'text-destructive' : 'text-muted-foreground',
                            )}>
                            {BODY_PLACEHOLDER}
                        </span>
                    )}
                    <div
                        ref={(element) => {
                            editable.editorRef.current = element
                            field.ref(element)
                        }}
                        id={EDITOR_ELEMENT_ID.BODY}
                        role='textbox'
                        aria-multiline
                        aria-label='본문'
                        aria-invalid={fieldState.invalid}
                        aria-describedby={fieldState.invalid ? EDITOR_ELEMENT_ID.BODY_ERROR : undefined}
                        contentEditable='plaintext-only'
                        suppressContentEditableWarning
                        spellCheck={false}
                        onInput={editable.handleInput}
                        onKeyDown={handleKeyDown}
                        onKeyUp={editable.handleCaretMove}
                        onMouseUp={editable.handleCaretMove}
                        onBlur={editable.handleBlur}
                        onPaste={editable.handlePaste}
                        onCompositionStart={editable.handleCompositionStart}
                        onCompositionEnd={editable.handleCompositionEnd}
                        className='flex-1 px-3.5 py-3 font-mono text-sm leading-relaxed whitespace-pre-wrap text-foreground focus-visible:-outline-offset-1'>
                        {initialContent}
                    </div>
                </div>
            </VirtualScroll>
            <div className='flex h-8 shrink-0 items-center justify-between gap-3 border-t border-border bg-muted/20 px-3.5 text-2xs text-muted-foreground'>
                {fieldState.error ? (
                    <FieldError id={EDITOR_ELEMENT_ID.BODY_ERROR}>{fieldState.error.message}</FieldError>
                ) : (
                    <span className='font-mono'>MARKDOWN · GFM</span>
                )}
                <span className='shrink-0'>
                    <span className={cn(COUNT_VALUE_CLASS_NAME, lineCount > 0 && 'text-foreground')}>{lineCount.toLocaleString(COUNT_LOCALE)}</span>줄
                    ·{' '}
                    <span className={cn(COUNT_VALUE_CLASS_NAME, characterCount > 0 && 'text-foreground')}>
                        {characterCount.toLocaleString(COUNT_LOCALE)}
                    </span>
                    자
                </span>
            </div>
        </div>
    )
}
