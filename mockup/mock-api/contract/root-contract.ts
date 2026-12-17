import { join } from 'node:path'
import { z } from 'zod'
import { MOCK_ROOT_APP_DIR } from '../mock-api.constant'

const ROOT_SCHEMA_SOURCES = [
    {
        path: 'entities/post.schema.ts',
        names: ['postListApiSchema', 'postListItemFullSchema', 'postDetailApiSchema', 'postFeedApiSchema'],
    },
    {
        path: 'entities/post-admin.schema.ts',
        names: [
            'postMutationApiSchema',
            'postDraftSaveApiSchema',
            'postDraftDiscardApiSchema',
            'postPublishApiSchema',
            'postUnpublishApiSchema',
            'adminPostCountsApiSchema',
            'postEditorApiSchema',
            'postDeleteApiSchema',
        ],
    },
    { path: 'entities/category.schema.ts', names: ['categoryListApiSchema', 'categoryCreateApiSchema'] },
    { path: 'entities/tag.schema.ts', names: ['tagListApiSchema', 'tagCreateApiSchema'] },
    {
        path: 'entities/comment.schema.ts',
        names: [
            'commentListApiSchema',
            'commentCreateApiSchema',
            'commentMutationApiSchema',
            'adminCommentHideApiSchema',
            'adminCommentDeleteApiSchema',
        ],
    },
    { path: 'entities/message.schema.ts', names: ['messagePageApiSchema', 'messageCreateApiSchema', 'messageDeleteApiSchema'] },
    {
        path: 'entities/image.schema.ts',
        names: ['imageListApiSchema', 'imagePrepareApiSchema', 'imageDeleteApiSchema', 'imageUploadServerResultSchema'],
    },
    { path: 'entities/site-settings.schema.ts', names: ['siteSettingsApiSchema', 'adminSiteSettingsApiSchema'] },
    { path: 'lib/auth/session.schema.ts', names: ['sessionSchema'] },
    { path: 'lib/api/api-response.schema.ts', names: ['apiErrorBodySchema', 'apiErrorCodeSchema'] },
] as const

export type RootSchemaName = (typeof ROOT_SCHEMA_SOURCES)[number]['names'][number]

export type RootSchemaRegistry = { get: (name: RootSchemaName) => z.ZodType; size: number }

const readExport = (module: unknown, name: string) => (typeof module === 'object' && module !== null ? Reflect.get(module, name) : undefined)

const loadSource = async ({ path, names }: (typeof ROOT_SCHEMA_SOURCES)[number]) => {
    const module: unknown = await import(join(MOCK_ROOT_APP_DIR, path))

    return names.map((name) => {
        const schema = readExport(module, name)
        if (!(schema instanceof z.ZodType)) throw new Error(`[mock contract] ${path} 에서 zod 스키마 ${name} 를 찾지 못했습니다`)

        return [name, schema] as const
    })
}

export const loadRootSchemas = async (): Promise<RootSchemaRegistry> => {
    const schemaByName = new Map<string, z.ZodType>((await Promise.all(ROOT_SCHEMA_SOURCES.map(loadSource))).flat())

    return {
        size: schemaByName.size,
        get: (name) => {
            const schema = schemaByName.get(name)
            if (!schema) throw new Error(`[mock contract] 등록되지 않은 스키마 ${name}`)

            return schema
        },
    }
}
