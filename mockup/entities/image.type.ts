import type { IsoDateString } from '@entities/api.type'

export type ImageAsset = {
    id: string
    r2Key: string
    url: string
    mimeType: string
    sizeBytes: number
    width: number | null
    height: number | null
    createdAt: IsoDateString
}
