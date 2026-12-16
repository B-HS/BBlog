'use client'

import { useState, type FC } from 'react'
import { ImageLightbox } from '@sharpening/shadcn/components/image-lightbox'
import type { LogEntryImage } from '@features/log/log-entry.type'

type LogEntryImagesProps = {
    images: LogEntryImage[]
}

const toImageLabel = (index: number) => `첨부 이미지 ${index + 1}`

export const LogEntryImages: FC<LogEntryImagesProps> = ({ images }) => {
    const [openIndex, setOpenIndex] = useState<number | null>(null)

    return (
        <>
            <ul aria-label='첨부 이미지' className='grid grid-cols-4 gap-2 sm:flex sm:flex-wrap'>
                {images.map((image, index) => (
                    <li key={image.id} className='contents'>
                        <button
                            type='button'
                            data-slot='log-image-trigger'
                            aria-label={`${toImageLabel(index)} 크게 보기`}
                            onClick={() => setOpenIndex(index)}
                            className='aspect-square w-full overflow-hidden border border-border bg-background outline-none transition-opacity hover:opacity-85 focus-visible:border-ring sm:size-24 3xl:size-32'>
                            <span data-slot='log-image-frame' className='relative block size-full'>
                                <img {...image.thumbnail} alt={toImageLabel(index)} className='absolute inset-0 size-full object-cover' />
                            </span>
                        </button>
                    </li>
                ))}
            </ul>
            <ImageLightbox
                images={images.map((image, index) => ({ id: image.id, url: image.lightboxSrc, alt: toImageLabel(index) }))}
                initialIndex={openIndex ?? 0}
                isOpen={openIndex !== null}
                onOpenChange={(isOpen) => !isOpen && setOpenIndex(null)}
            />
        </>
    )
}
