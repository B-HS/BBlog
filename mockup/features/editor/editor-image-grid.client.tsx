'use client'

import { useState, type FC, type MouseEvent } from 'react'
import { ImageIcon, TriangleAlert } from 'lucide-react'
import { Alert, AlertDescription } from '@sharpening/shadcn/components/alert'
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@sharpening/shadcn/components/alert-dialog'
import { Empty } from '@sharpening/shadcn/components/empty'
import { Skeleton } from '@sharpening/shadcn/components/skeleton'
import { Spinner } from '@sharpening/shadcn/components/spinner'
import type { ImageAsset } from '@entities/image.type'
import { EditorImageTile } from '@features/editor/editor-image-tile.client'
import { useEditorSession } from '@features/editor/use-editor-session'
import { RetryButton } from '@features/state/retry-button.client'

const SKELETON_TILE_KEYS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const
const MATRIX_CLASS_NAME = '-me-px -mb-px grid grid-cols-[repeat(auto-fill,minmax(4rem,1fr))]'
const CELL_CLASS_NAME = 'aspect-square border-e border-b border-border'

export const EditorImageGrid: FC = () => {
    const [pendingDeleteImage, setPendingDeleteImage] = useState<ImageAsset | null>(null)
    const [isDeleting, setIsDeleting] = useState(false)

    const { images, uploadingImages, imageListState, retryImageList, deleteImage } = useEditorSession()

    const handleDeleteConfirm = async (event: MouseEvent<HTMLButtonElement>) => {
        event.preventDefault()
        if (!pendingDeleteImage) return

        setIsDeleting(true)
        await deleteImage(pendingDeleteImage.id)
        setIsDeleting(false)
        setPendingDeleteImage(null)
    }

    if (imageListState === 'loading') {
        return (
            <div data-slot='editor-image-grid' data-state='loading' className='overflow-hidden'>
                <ul aria-busy='true' aria-label='이미지 목록을 불러오는 중' className={MATRIX_CLASS_NAME}>
                    {SKELETON_TILE_KEYS.map((key) => (
                        <li key={key} className={CELL_CLASS_NAME}>
                            <Skeleton className='size-full' />
                        </li>
                    ))}
                </ul>
            </div>
        )
    }

    if (imageListState === 'error') {
        return (
            <div data-slot='editor-image-grid' data-state='error' className='p-3.5'>
                <Alert variant='destructive' className='gap-1.5'>
                    <p className='flex items-center gap-1.5 text-xs leading-none font-semibold text-foreground [&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0'>
                        <TriangleAlert aria-hidden='true' className='text-destructive' />
                        이미지 목록을 불러오지 못했습니다
                    </p>
                    <AlertDescription>올린 이미지는 그대로 있습니다. 다시 불러와 주세요.</AlertDescription>
                    <div className='mt-1.5'>
                        <RetryButton onRetry={retryImageList} />
                    </div>
                </Alert>
            </div>
        )
    }

    if (images.length === 0 && uploadingImages.length === 0) {
        return (
            <Empty
                data-slot='editor-image-grid'
                data-state='empty'
                icon={<ImageIcon aria-hidden='true' className='size-5' />}
                title='올린 이미지가 없습니다'
                description='이미지 올리기로 파일을 고르면 여기에 모입니다.'
                className='min-h-40'
            />
        )
    }

    return (
        <div data-slot='editor-image-grid' data-state='ready' className='overflow-hidden'>
            <ul aria-label='올린 이미지' className={MATRIX_CLASS_NAME}>
                {uploadingImages.map((upload) => (
                    <li key={upload.id} className={CELL_CLASS_NAME}>
                        <span className='flex size-full items-center justify-center bg-muted/40'>
                            <Spinner label={`${upload.name} 올리는 중`} className='size-3.5' />
                        </span>
                    </li>
                ))}
                {images.map((image) => (
                    <li key={image.id} className={CELL_CLASS_NAME}>
                        <EditorImageTile image={image} onRequestDelete={() => setPendingDeleteImage(image)} />
                    </li>
                ))}
            </ul>
            <AlertDialog open={pendingDeleteImage !== null} onOpenChange={(isOpen) => !isOpen && !isDeleting && setPendingDeleteImage(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>이미지 삭제</AlertDialogTitle>
                        <AlertDialogDescription>
                            이 이미지를 삭제할까요? 본문에 넣은 마크다운은 남지만 이미지는 더 이상 보이지 않습니다.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isDeleting}>취소</AlertDialogCancel>
                        <AlertDialogAction disabled={isDeleting} onClick={handleDeleteConfirm}>
                            {isDeleting && <Spinner aria-hidden='true' className='size-3.5 text-current' />}
                            삭제
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}
