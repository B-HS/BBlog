import 'server-only'
import { fetchPublic } from '@lib/api/server-fetch'
import { fetchAsViewer } from '@lib/api/viewer-fetch'
import { CACHE_TAG } from '@lib/cache/cache-tag'
import { tagListApiSchema } from '@entities/tag.schema'

export const getTagList = async () => fetchPublic('/api/blog/tags', tagListApiSchema, { tags: [CACHE_TAG.TAGS] })

export const getAdminTagList = async () => fetchAsViewer('/api/blog/tags', tagListApiSchema)
