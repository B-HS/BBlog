'use client'

import Link from 'next/link'
import { Eye, FileCheck2, Save, Send } from 'lucide-react'
import type { FC } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { EditorSaveButton } from '@features/editor/editor-save-button.client'
import { useEditorSession } from '@features/editor/use-editor-session'

export const EditorSaveActions: FC = () => {
    const { postId, savedPost } = useEditorSession()

    return (
        <>
            {postId !== null && (
                <Button
                    asChild
                    variant='ghost'
                    size='bar-sm'
                    className='border-s border-border px-3.5 text-muted-foreground hover:text-foreground max-sm:hidden'>
                    <Link href={`/article/${postId}`}>
                        <Eye aria-hidden='true' />글 보기
                    </Link>
                </Button>
            )}
            {savedPost.status === 'published' ? (
                <EditorSaveButton intent='update' label='변경 저장' mobileLabel='저장' variant='signal' icon={<FileCheck2 aria-hidden='true' />} />
            ) : (
                <>
                    <EditorSaveButton intent='draft' label='초안 저장' variant='outline' isLabelHiddenOnMobile icon={<Save aria-hidden='true' />} />
                    <EditorSaveButton intent='publish' label='발행' variant='signal' icon={<Send aria-hidden='true' />} />
                </>
            )}
        </>
    )
}
