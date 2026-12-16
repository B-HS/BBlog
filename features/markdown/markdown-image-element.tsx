import { getImageProps } from 'next/image'
import type { ComponentProps, FC } from 'react'
import type { Element } from 'hast'
import { MarkdownImage } from '@features/markdown/markdown-image.client'
import { createBodyImageSizes } from '@lib/image/create-body-image-sizes'
import { BODY_IMAGE_SIZES_UNKNOWN } from '@lib/image/image-sizes.constant'
import { isOptimizableImageSrc } from '@lib/image/is-optimizable-image-src'

type MarkdownImageElementProps = ComponentProps<'img'> & { node?: Element }

const toPixel = (value: number | string | undefined) => {
    const pixel = Number(value)

    return value !== undefined && Number.isFinite(pixel) && pixel > 0 ? pixel : undefined
}

const createOptimizedSource = (src: string, alt: string, width: number | undefined, height: number | undefined) => {
    const sizes = width ? createBodyImageSizes(width) : BODY_IMAGE_SIZES_UNKNOWN
    const { props } = width && height ? getImageProps({ src, alt, width, height, sizes }) : getImageProps({ src, alt, fill: true, sizes })

    return { src: props.src, srcSet: props.srcSet, sizes: props.sizes }
}

export const MarkdownImageElement: FC<MarkdownImageElementProps> = ({ node, src, alt, width, height, className, loading }) => {
    const title = node?.properties.title

    if (typeof src !== 'string' || !src) return null

    const imageWidth = toPixel(width)
    const imageHeight = toPixel(height)
    const imageAlt = alt ?? ''

    return (
        <MarkdownImage
            source={isOptimizableImageSrc(src) ? createOptimizedSource(src, imageAlt, imageWidth, imageHeight) : { src }}
            alt={imageAlt}
            caption={typeof title === 'string' && title.trim() ? title.trim() : undefined}
            width={imageWidth}
            height={imageHeight}
            className={className}
            isBlock={node?.properties.dataBlock === true}
            isEager={loading === 'eager'}
        />
    )
}
