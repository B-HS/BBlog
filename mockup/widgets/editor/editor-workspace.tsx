import type { ComponentProps, FC } from 'react'
import type { PostDetail } from '@entities/post.type'
import type { SavedPostStatus } from '@features/editor/editor.type'
import { EDITOR_LAYOUT_CLASS } from '@features/editor/editor-layout-class.constant'
import { EditorPanes } from '@features/editor/editor-panes.client'
import { EditorProvider } from '@features/editor/editor-provider.client'
import { EditorSaveActions } from '@features/editor/editor-save-actions.client'
import { EditorSaveAlert } from '@features/editor/editor-save-alert.client'
import { EditorStatusBadges } from '@features/editor/editor-status-badges.client'
import { EditorTitleField } from '@features/editor/editor-title-field.client'
import { MarkdownEditor } from '@features/editor/markdown-editor.client'
import { EditorInspector } from '@widgets/editor/editor-inspector'
import { EditorPreview } from '@widgets/editor/editor-preview.client'
import { PageBar } from '@widgets/page-bar/page-bar'

type EditorWorkspaceProps = Omit<ComponentProps<typeof EditorProvider>, 'children' | 'mode' | 'postId' | 'initialSavedPost'> & {
    post: PostDetail | null
}

const toSavedStatus = (post: PostDetail | null): SavedPostStatus => {
    if (!post) return 'unsaved'

    return post.isPublished ? 'published' : 'draft'
}

export const EditorWorkspace: FC<EditorWorkspaceProps> = ({ post, ...providerProps }) => (
    <EditorProvider
        {...providerProps}
        mode={post ? 'edit' : 'create'}
        postId={post?.postId ?? null}
        initialSavedPost={{ status: toSavedStatus(post), isHide: post?.isHide ?? false }}>
        <div data-slot='editor' className={EDITOR_LAYOUT_CLASS.SHELL}>
            <PageBar eyebrow={post ? `EDIT · #${post.postId}` : 'NEW POST'} title={post ? '글 수정' : '새 글'} actions={<EditorSaveActions />}>
                <EditorStatusBadges />
            </PageBar>
            <EditorSaveAlert />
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
                settings={<EditorInspector post={post} commentCount={post?.commentCount ?? 0} />}
            />
        </div>
    </EditorProvider>
)
