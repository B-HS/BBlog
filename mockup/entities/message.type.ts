import type { IsoDateString } from '@entities/api.type'

export type MessageImage = {
    id: string
    url: string
    mimeType: string
    width: number | null
    height: number | null
}

export type MessageRecord = {
    id: string
    userId: string
    body: string
    replyToId: string | null
    retweetOfId: string | null
    createdAt: IsoDateString
    updatedAt: IsoDateString
    deletedAt: IsoDateString | null
    images: MessageImage[]
    user: { id: string; name: string; image: string | null }
}

export type MessagePage = {
    content: MessageRecord[]
    totalElements: number
    totalPages: number
    prev: number | null
    next: number | null
}

export type MessageCreateRequest = { body: string; imageIds: string[] }
