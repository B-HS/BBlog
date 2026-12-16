import type { ComponentProps } from 'react'

export type LogEntryThumbnail = Pick<ComponentProps<'img'>, 'src' | 'srcSet' | 'sizes' | 'loading' | 'decoding'>

export type LogEntryImage = {
    id: string
    thumbnail: LogEntryThumbnail
    lightboxSrc: string
}

export type LogEntry = {
    id: string
    authorName: string
    createdAt: string
    dateTime: string
    createdAtLabel: string
    body: string
    images: LogEntryImage[]
}
