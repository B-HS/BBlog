'use client'

import { useUploadImage } from '@entities/image.client'
import { useCreateMessage } from '@entities/message.client'
import { LOG_USER_ID } from '@lib/constants'
import { Button } from '@sharpening/shadcn/components/button'
import { Spinner } from '@sharpening/shadcn/components/spinner'
import { Textarea } from '@sharpening/shadcn/components/textarea'
import { ImageIcon, X } from 'lucide-react'
import { useRef, useState, type ChangeEvent, type FC } from 'react'
import { toast } from 'sonner'

export const LogMessageForm: FC = () => {
    const fileInputRef = useRef<HTMLInputElement>(null)
    const [body, setBody] = useState('')
    const [attachedImageIds, setAttachedImageIds] = useState<string[]>([])
    const [previewUrls, setPreviewUrls] = useState<string[]>([])
    const { mutate: createMessage, isPending: isCreating } = useCreateMessage(LOG_USER_ID)
    const { mutateAsync: uploadImage, isPending: isUploading } = useUploadImage()

    const handleImageChange = async (e: ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files ?? [])
        if (files.length === 0) return

        const imageFiles = files.filter((file) => file.type.startsWith('image/'))
        if (imageFiles.length !== files.length) {
            toast.error('이미지 파일만 업로드 가능합니다')
            return
        }

        try {
            const uploadPromises = imageFiles.map((file) => uploadImage(file))
            const results = await Promise.all(uploadPromises)

            const newImageIds = results.map((r) => r.id)
            const newPreviewUrls = results.map((r) => r.url)

            if (newImageIds.length > 0) {
                setAttachedImageIds([...attachedImageIds, ...newImageIds])
                setPreviewUrls([...previewUrls, ...newPreviewUrls])
                toast.success(`${newImageIds.length}개의 이미지가 업로드되었습니다`)
            }
        } catch (error) {
            toast.error('이미지 업로드에 실패했습니다')
        } finally {
            if (fileInputRef.current) {
                fileInputRef.current.value = ''
            }
        }
    }

    const handleRemoveImage = (index: number) => {
        setAttachedImageIds(attachedImageIds.filter((_, i) => i !== index))
        setPreviewUrls(previewUrls.filter((_, i) => i !== index))
    }

    const handleSubmit = () => {
        if (!body.trim() && attachedImageIds.length === 0) return

        createMessage(
            {
                body: body.trim(),
                imageIds: attachedImageIds,
            },
            {
                onSuccess: () => {
                    setBody('')
                    setAttachedImageIds([])
                    setPreviewUrls([])
                },
            },
        )
    }

    return (
        <div className='flex flex-col gap-2 border-b border-border bg-muted/15 p-4'>
            <label htmlFor='message-textarea' className='sr-only'>
                메시지 작성
            </label>
            <Textarea
                id='message-textarea'
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder='메시지 작성'
                rows={2}
                className='max-h-72 min-h-16 resize-none bg-card'
                disabled={isCreating || isUploading}
            />

            {previewUrls.length > 0 && (
                <div className='grid grid-cols-2 gap-2 sm:grid-cols-4'>
                    {previewUrls.map((url, index) => (
                        <div key={url} className='flex flex-col border border-border bg-card'>
                            <img src={url} alt={`첨부 이미지 ${index + 1}`} className='aspect-square w-full bg-muted object-cover' />
                            <div className='flex items-center justify-end border-t border-border p-1'>
                                <Button
                                    type='button'
                                    variant='ghost'
                                    size='icon-xs'
                                    aria-label='이미지 제거'
                                    onClick={() => handleRemoveImage(index)}>
                                    <X />
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <div className='flex items-center justify-end gap-2'>
                <input
                    ref={fileInputRef}
                    type='file'
                    accept='image/*'
                    multiple
                    onChange={handleImageChange}
                    className='hidden'
                    id='image-upload'
                    disabled={isUploading || isCreating}
                />
                <Button
                    type='button'
                    variant='outline'
                    size='icon-sm'
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading || isCreating}
                    aria-label='이미지 첨부'
                    aria-busy={isUploading}>
                    {isUploading ? <Spinner className='size-3.5 text-current' label='이미지 업로드 중' /> : <ImageIcon />}
                </Button>
                <Button
                    type='button'
                    variant='signal'
                    size='sm'
                    onClick={handleSubmit}
                    disabled={(!body.trim() && attachedImageIds.length === 0) || isCreating || isUploading}>
                    {isCreating ? <Spinner className='size-3.5 text-current' label='게시 중' /> : '게시'}
                </Button>
            </div>
        </div>
    )
}
