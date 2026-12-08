'use client'

import { useDeleteImage, useGetImageList, useUploadImage } from '@entities/image.client'
import { SectionBar } from '@features/common/section-bar'
import { Alert, AlertDescription, AlertTitle } from '@sharpening/shadcn/components/alert'
import { Button } from '@sharpening/shadcn/components/button'
import { Skeleton } from '@sharpening/shadcn/components/skeleton'
import { Image } from '@ui/image'
import { ChangeEvent, FC, useRef } from 'react'
import { toast } from 'sonner'
import { X } from 'lucide-react'

const SKELETON_TILE_IDS = ['image-skeleton-1', 'image-skeleton-2', 'image-skeleton-3']
const IMAGE_LIST_SCROLL_CLASS = 'max-h-60 overflow-y-auto [scrollbar-color:var(--sp-border)_transparent] [scrollbar-width:thin]'

export const PostImages: FC = () => {
    const fileInputRef = useRef<HTMLInputElement>(null)
    const { data, isPending, isError, refetch } = useGetImageList()
    const { mutate: uploadImage } = useUploadImage()
    const { mutate: deleteImage } = useDeleteImage()

    const handleUploadImage = (e: ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files
        if (files && files.length > 0) {
            Array.from(files).forEach((file) => {
                uploadImage(file, {
                    onSuccess: () => {
                        toast.success(`${file.name} 업로드 완료`)
                    },
                })
            })
            e.target.value = ''
        }
    }

    const handleDeleteImage = (id: string) => {
        deleteImage(id, {
            onSuccess: () => toast.success('이미지를 삭제했습니다'),
            onError: () => toast.error('이미지 삭제에 실패했습니다'),
        })
    }

    const copyImageMarkdown = (url: string, alt: string) => {
        const markdown = `![${alt}](${url})`
        navigator.clipboard.writeText(markdown)
        toast.success('이미지 마크다운이 복사되었습니다')
    }

    return (
        <section aria-label='이미지' className='flex shrink-0 flex-col border-t border-border'>
            <SectionBar title='이미지' count={data?.length}>
                <Button type='button' variant='ghost' size='bar-sm' onClick={() => fileInputRef.current?.click()}>
                    파일 선택
                </Button>
            </SectionBar>
            <input ref={fileInputRef} type='file' accept='image/*' multiple onChange={handleUploadImage} className='hidden' />
            {isPending && (
                <div role='status' aria-busy='true' aria-label='이미지 불러오는 중' className='flex flex-wrap gap-2 p-3'>
                    {SKELETON_TILE_IDS.map((tileId) => (
                        <Skeleton key={tileId} className='h-32 w-24' />
                    ))}
                </div>
            )}
            {isError && (
                <div className='p-3'>
                    <Alert variant='destructive'>
                        <AlertTitle>이미지를 불러오지 못했습니다</AlertTitle>
                        <AlertDescription>네트워크 상태를 확인한 뒤 다시 시도해 주세요.</AlertDescription>
                        <div className='mt-2'>
                            <Button type='button' variant='outline' size='xs' onClick={() => refetch()}>
                                다시 시도
                            </Button>
                        </div>
                    </Alert>
                </div>
            )}
            {data?.length === 0 && <p className='p-3 text-xs text-muted-foreground'>업로드한 이미지가 없습니다.</p>}
            {data && data.length > 0 && (
                <div className={IMAGE_LIST_SCROLL_CLASS}>
                    <div className='flex flex-wrap gap-2 p-3'>
                        {data.map((image) => (
                            <div key={image.id} className='flex w-24 shrink-0 flex-col border border-border bg-card'>
                                <button
                                    type='button'
                                    aria-label='이미지 마크다운 복사'
                                    onClick={() => copyImageMarkdown(image.url, '')}
                                    className='relative block h-24 w-full overflow-hidden focus-visible:-outline-offset-1'>
                                    <Image src={image.url} alt='' fill className='object-cover' sizes='96px' />
                                </button>
                                <div className='flex items-center justify-end border-t border-border p-1'>
                                    <Button
                                        type='button'
                                        variant='ghost'
                                        size='icon-xs'
                                        aria-label='이미지 삭제'
                                        onClick={() => handleDeleteImage(image.id)}>
                                        <X />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </section>
    )
}
