import type { ComponentProps, FC } from 'react'
import type { Element } from 'hast'
import { MarkdownImage } from '@features/markdown/markdown-image.client'

type MarkdownImageElementProps = ComponentProps<'img'> & { node?: Element }

const toPixel = (value: number | string | undefined) => {
    const pixel = Number(value)

    return value !== undefined && Number.isFinite(pixel) && pixel > 0 ? pixel : undefined
}

export const MarkdownImageElement: FC<MarkdownImageElementProps> = ({ node, src, alt, width, height, className, loading }) => {
    const title = node?.properties.title

    if (typeof src !== 'string' || !src) return null

    return (
        <MarkdownImage
            src={src}
            alt={alt ?? ''}
            caption={typeof title === 'string' && title.trim() ? title.trim() : undefined}
            width={toPixel(width)}
            height={toPixel(height)}
            className={className}
            isBlock={node?.properties.dataBlock === true}
            isEager={loading === 'eager'}
        />
    )
}
