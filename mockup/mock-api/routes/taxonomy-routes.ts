import { isAdminViewer, requireAdminUser } from '../auth/mock-session'
import { rootBody } from '../contract/contract-target'
import { isPublicPost } from '../domain/post-status'
import { successResult } from '../http/mock-result'
import { jsonRoute, type MockRouteContext } from '../http/mock-route'
import { parseInput, readJsonBody } from '../http/request-input'
import { categoryCreateSchema, tagCreateSchema } from '../http/request-schema'
import { getMockNow } from '../state/mock-clock'
import { getMockData, updateMockData } from '../state/mock-store'

const listPublicPosts = () => {
    const now = getMockNow()
    return getMockData().posts.filter((post) => isPublicPost(post, now))
}

const listCategories = () => {
    const publicPosts = listPublicPosts()
    const categories = getMockData().categories.map((category) => ({
        ...category,
        postCount: publicPosts.filter((post) => post.categoryId === category.categoryId).length,
    }))

    return successResult({ categories })
}

const listTags = ({ viewer }: MockRouteContext) => {
    const publicPosts = listPublicPosts()
    const isAdmin = isAdminViewer(viewer)
    const tags = getMockData()
        .tags.map((tag) => ({ ...tag, postCount: publicPosts.filter((post) => post.tagIds.includes(tag.tagId)).length }))
        .filter((tag) => isAdmin || tag.postCount > 0)

    return successResult({ tags })
}

const createCategory = async ({ viewer, request }: MockRouteContext) => {
    requireAdminUser(viewer)
    const { category } = parseInput(categoryCreateSchema, await readJsonBody(request))
    const created = { categoryId: Math.max(0, ...getMockData().categories.map((item) => item.categoryId)) + 1, category, isHide: false as const }
    updateMockData((current) => ({ ...current, categories: [...current.categories, created] }))

    return successResult(created)
}

const createTag = async ({ viewer, request }: MockRouteContext) => {
    requireAdminUser(viewer)
    const { tag } = parseInput(tagCreateSchema, await readJsonBody(request))
    const created = { tagId: Math.max(0, ...getMockData().tags.map((item) => item.tagId)) + 1, tag }
    updateMockData((current) => ({ ...current, tags: [...current.tags, created] }))

    return successResult(created)
}

export const TAXONOMY_ROUTES = [
    jsonRoute('GET', '/api/blog/categories', [rootBody('categoryListApiSchema')], listCategories),
    jsonRoute('POST', '/api/blog/categories', [rootBody('categoryCreateApiSchema')], createCategory),
    jsonRoute('GET', '/api/blog/tags', [rootBody('tagListApiSchema')], listTags),
    jsonRoute('POST', '/api/blog/tags', [rootBody('tagCreateApiSchema')], createTag),
]
