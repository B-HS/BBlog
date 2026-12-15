import type { PostCountApi02 } from '@entities/api.type'

export type CategoryRecord = { categoryId: number; category: string; isHide: false }

export type CategoryItem = CategoryRecord & PostCountApi02
