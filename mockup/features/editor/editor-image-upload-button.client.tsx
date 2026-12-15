'use client'

import { useRef, type ChangeEvent, type FC } from 'react'
import { Upload } from 'lucide-react'
import { Button } from '@sharpening/shadcn/components/button'
import { useEditorSession } from '@features/editor/use-editor-session'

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
                disabled={imageListState !== 'ready'}
                onClick={() => inputRef.current?.click()}
                className='border-s border-border px-3.5 text-muted-foreground hover:text-foreground'>
                <Upload aria-hidden='true' />
                이미지 올리기
            </Button>
        </>
    )
}
