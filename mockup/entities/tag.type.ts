import type { PostCountApi02 } from '@entities/api.type'

export type TagRecord = { tagId: number; tag: string }

export type TagItem = TagRecord & PostCountApi02
