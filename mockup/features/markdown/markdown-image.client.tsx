'use client'

import Image from 'next/image'
import { useEffect, useRef, useState, type FC } from 'react'
import { ImageOff } from 'lucide-react'
import { cn } from '@sharpening/shadcn/lib/cn'
import { isRenderableImageSrc } from '@features/markdown/is-renderable-image-src'

type MarkdownImageProps = {
    src: string
    alt: string
    caption?: string
    width?: number
    height?: number
    className?: string
    isBlock: boolean
    isEager: boolean
}

const IMAGE_SIZES = '(min-width: 64rem) 56rem, 100vw'
const FALLBACK_LABEL = '이미지를 불러올 수 없습니다'

export const MarkdownImage: FC<MarkdownImageProps> = ({ src, alt, caption, width, height, className, isBlock, isEager }) => {
    const imageRef = useRef<HTMLImageElement>(null)
    const [isLoaded, setIsLoaded] = useState(false)
    const [hasFailed, setHasFailed] = useState(false)

    const hasWidth = width !== undefined
    const hasHeight = height !== undefined
    const hasIntrinsicSize = hasWidth && hasHeight
    const isFallbackShown = hasFailed || !isRenderableImageSrc(src)
    const isFrameFitted = !isFallbackShown && (isLoaded || hasIntrinsicSize)
    const FrameTag = isBlock ? 'figure' : 'span'

    useEffect(() => {
        const image = imageRef.current
        if (!image?.complete) return

        if (image.naturalWidth > 0) {
            setIsLoaded(true)
            return
        }

        setHasFailed(true)
    }, [])

    return (
        <FrameTag
            data-slot='markdown-image'
            className={cn(
                'min-w-0 flex-col border border-border bg-card',
                isBlock ? 'flex' : 'inline-flex max-w-full align-top',
                isBlock && isFrameFitted && 'w-fit max-w-full',
                className,
            )}>
            {isFallbackShown ? (
                <span
                    role='img'
                    aria-label={alt || FALLBACK_LABEL}
                    className='flex min-h-24 w-full flex-col items-center justify-center gap-1.5 bg-muted/40 p-3 text-center text-2xs text-muted-foreground'>
                    <ImageOff className='size-4 shrink-0' aria-hidden='true' />
                    <span className='leading-4'>{FALLBACK_LABEL}</span>
                </span>
            ) : (
                <span
                    className={cn(
                        'relative flex items-center justify-center overflow-hidden bg-sidebar',
                        !isLoaded && !hasIntrinsicSize && 'min-h-24',
                    )}>
                    {!isLoaded && <span aria-hidden='true' className='absolute inset-0 animate-pulse bg-muted' />}
                    <Image
                        ref={imageRef}
                        src={src}
                        alt={alt}
                        width={hasIntrinsicSize ? width : 0}
                        height={hasIntrinsicSize ? height : 0}
                        sizes={IMAGE_SIZES}
                        loading={isEager ? 'eager' : 'lazy'}
                        fetchPriority={isEager ? 'high' : 'auto'}
                        onLoad={() => setIsLoaded(true)}
                        onError={() => setHasFailed(true)}
                        style={{ width: hasWidth && !hasHeight ? width : undefined, maxHeight: hasHeight && !hasWidth ? height : undefined }}
                        className={cn(
                            'block h-auto max-w-full transition-opacity duration-150 ease-standard',
                            !hasWidth && 'w-auto',
                            !hasWidth && !hasHeight && 'max-h-128',
                            isLoaded ? 'opacity-100' : 'opacity-0',
                        )}
                    />
                </span>
            )}
            {isBlock && caption && (
                <figcaption className='w-0 min-w-full border-t border-border px-3 py-2 text-xs leading-relaxed text-muted-foreground'>
                    {caption}
                </figcaption>
            )}
        </FrameTag>
    )
}
