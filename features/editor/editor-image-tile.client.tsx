'use client'

import { Copy, FileInput, Trash2 } from 'lucide-react'
import { getImageProps } from 'next/image'
import type { FC } from 'react'
import { toast } from 'sonner'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@sharpening/shadcn/components/dropdown-menu'
import { MediaImage } from '@sharpening/shadcn/components/media-image'
import type { ImageAsset } from '@entities/image.schema'
import { isOptimizableImageSrc } from '@lib/image/is-optimizable-image-src'
import { EDITOR_TOAST } from '@features/editor/editor.constant'
import { useEditorSession } from '@features/editor/use-editor-session'

type EditorImageTileProps = {
    image: ImageAsset
    onRequestDelete: () => void
}

const FILE_EXTENSION_PATTERN = /\.[^.]+$/
const TILE_IMAGE_SIZES = '(min-width: 640px) 96px, 33vw'

const createTileSource = (src: string) => {
    if (!isOptimizableImageSrc(src)) return { src }

    const { props } = getImageProps({ src, alt: '', fill: true, sizes: TILE_IMAGE_SIZES })
    return { src: props.src, srcSet: props.srcSet, sizes: props.sizes }
}

export const EditorImageTile: FC<EditorImageTileProps> = ({ image, onRequestDelete }) => {
    const { bodyEditorRef } = useEditorSession()

    const imageName = (image.r2Key.split('/').at(-1) ?? image.r2Key).replace(FILE_EXTENSION_PATTERN, '')
    const markdown = `![${imageName}](${image.url})`
    const tileSource = createTileSource(image.url)

    const handleInsert = () => {
        bodyEditorRef.current?.insertBlock(markdown)
        toast.success(EDITOR_TOAST.IMAGE_PLACED)
    }

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(markdown)
            toast.success(EDITOR_TOAST.IMAGE_MARKDOWN_COPIED)
        } catch {
            toast.error(EDITOR_TOAST.IMAGE_COPY_FAILED)
        }
    }

    return (
        <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
                <button
                    type='button'
                    data-slot='editor-image-tile'
                    aria-label={`${imageName} 이미지 메뉴`}
                    className='group relative block size-full bg-sidebar outline-none after:pointer-events-none after:absolute after:inset-0 focus-visible:after:ring-1 focus-visible:after:ring-ring focus-visible:after:ring-inset data-[state=open]:after:ring-1 data-[state=open]:after:ring-ring data-[state=open]:after:ring-inset'>
                    <MediaImage
                        {...tileSource}
                        alt=''
                        fallbackLabel='불러오지 못함'
                        containerClassName='size-full min-h-0'
                        className='size-full object-cover transition-opacity group-hover:opacity-80'
                    />
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='start' className='max-w-64'>
                <DropdownMenuLabel className='truncate font-mono normal-case'>{imageName}</DropdownMenuLabel>
                <DropdownMenuItem onSelect={handleInsert}>
                    <FileInput aria-hidden='true' />
                    본문에 넣기
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={handleCopy}>
                    <Copy aria-hidden='true' />
                    마크다운 복사
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={onRequestDelete} className='text-destructive focus:text-destructive'>
                    <Trash2 aria-hidden='true' />
                    삭제
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
