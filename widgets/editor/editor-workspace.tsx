import type { ComponentProps, FC } from 'react'
import { EditorBackupAlert } from '@features/editor/editor-backup-alert.client'
import { EditorConflictAlert } from '@features/editor/editor-conflict-alert.client'
import { EDITOR_LAYOUT_CLASS } from '@features/editor/editor-layout-class.constant'
import { EditorPanes } from '@features/editor/editor-panes.client'
import { EditorProvider } from '@features/editor/editor-provider.client'
import { EditorSaveAlert } from '@features/editor/editor-save-alert.client'
import { EditorStaleAlert } from '@features/editor/editor-stale-alert.client'
import { EditorTitleField } from '@features/editor/editor-title-field.client'
import { EditorUnconfirmedCreateAlert } from '@features/editor/editor-unconfirmed-create-alert.client'
import { MarkdownEditor } from '@features/editor/markdown-editor.client'
import { EditorInspector } from '@widgets/editor/editor-inspector'
import { EditorPageBar } from '@widgets/editor/editor-page-bar.client'
import { EditorPreview } from '@widgets/editor/editor-preview.client'

type EditorWorkspaceProps = Omit<ComponentProps<typeof EditorProvider>, 'children'>

export const EditorWorkspace: FC<EditorWorkspaceProps> = (providerProps) => (
    <EditorProvider {...providerProps}>
        <div data-slot='editor' className={EDITOR_LAYOUT_CLASS.SHELL}>
            <EditorPageBar />
            <EditorConflictAlert />
            <EditorUnconfirmedCreateAlert />
            <EditorSaveAlert />
            <EditorStaleAlert />
            <EditorBackupAlert />
            <EditorPanes
                write={
                    <>
                        <div className='shrink-0 border-b border-border bg-card p-3.5'>
                            <EditorTitleField />
                        </div>
                        <MarkdownEditor />
                    </>
                }
                preview={<EditorPreview />}
                settings={<EditorInspector />}
            />
        </div>
    </EditorProvider>
)
