import 'server-only'
import { fetchPublic } from '@lib/api/server-fetch'
import { CACHE_TAG } from '@lib/cache/cache-tag'
import { categoryListApiSchema } from '@entities/category.schema'

export const getCategoryList = async () => fetchPublic('/api/blog/categories', categoryListApiSchema, { tags: [CACHE_TAG.CATEGORIES] })
