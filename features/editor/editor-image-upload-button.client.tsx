'use client'

import { useRef, type ChangeEvent, type FC } from 'react'
import { Upload } from 'lucide-react'
import { Button } from '@sharpening/shadcn/components/button'
import { cn } from '@sharpening/shadcn/lib/cn'
import { useEditorSession } from '@features/editor/use-editor-session'
import { SITE_TRACK } from '@lib/layout/site-track.constant'

export const EditorImageUploadButton: FC = () => {
    const inputRef = useRef<HTMLInputElement>(null)

    const { uploadImageFiles, imageListState } = useEditorSession()

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(event.target.files ?? [])
        event.target.value = ''
        uploadImageFiles(files)
    }

    return (
        <>
            <input
                ref={inputRef}
                type='file'
                accept='image/*'
                multiple
                tabIndex={-1}
                aria-label='올릴 이미지 선택'
                onChange={handleFileChange}
                className='sr-only'
            />
            <Button
                type='button'
                variant='ghost'
                size='bar-sm'
                data-slot='editor-image-upload'
                aria-label='이미지 올리기'
                disabled={imageListState !== 'ready'}
                onClick={() => inputRef.current?.click()}
                className={cn('border-s border-border text-muted-foreground hover:text-foreground', SITE_TRACK.TEXT)}>
                <Upload aria-hidden='true' />
                <span className='hidden sm:inline'>올리기</span>
            </Button>
        </>
    )
}
