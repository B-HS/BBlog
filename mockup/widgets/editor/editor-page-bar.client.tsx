'use client'

import Link from 'next/link'
import { Eye, FileCheck2, Save, Send } from 'lucide-react'
import type { FC } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { EditorSaveButton } from '@features/editor/editor-save-button.client'
import { EditorStatusBadges } from '@features/editor/editor-status-badges.client'
import { useEditorSession } from '@features/editor/use-editor-session'
import { PageBar } from '@widgets/page-bar/page-bar'

const THIRD_CELL_HIDDEN_BELOW_SM_CLASS_NAME = 'max-sm:[&_[data-slot=page-bar-end-cell][data-position=third-last]]:hidden'

type EditorPageBarProps = {
    eyebrow: string
    title: string
}

export const EditorPageBar: FC<EditorPageBarProps> = ({ eyebrow, title }) => {
    const { postId, savedPost } = useEditorSession()

    const isPublished = savedPost.status === 'published'
    const viewLink =
        postId === null ? null : (
            <Button
                key='view'
                asChild
                variant='ghost'
                size={isPublished ? 'bar-icon' : 'bar-sm'}
                className='text-muted-foreground hover:text-foreground'>
                <Link href={`/article/${postId}`} aria-label='글 보기'>
                    <Eye aria-hidden='true' />
                    {isPublished ? null : <span className='hidden sm:inline'>글 보기</span>}
                </Link>
            </Button>
        )

    return (
        <PageBar
            eyebrow={eyebrow}
            title={title}
            className={THIRD_CELL_HIDDEN_BELOW_SM_CLASS_NAME}
            endActions={
                isPublished
                    ? [
                          <EditorSaveButton
                              key='update'
                              intent='update'
                              label='변경 저장'
                              visibleLabel='변경 저장'
                              variant='signal'
                              icon={<FileCheck2 aria-hidden='true' />}
                          />,
                          null,
                          viewLink,
                      ]
                    : [
                          <EditorSaveButton
                              key='publish'
                              intent='publish'
                              label='발행'
                              visibleLabel='발행'
                              variant='signal'
                              icon={<Send aria-hidden='true' />}
                          />,
                          <EditorSaveButton key='draft' intent='draft' label='초안 저장' variant='outline' icon={<Save aria-hidden='true' />} />,
                          viewLink,
                      ]
            }>
            <EditorStatusBadges />
        </PageBar>
    )
}
