import { CATEGORY_FIXTURES } from '@entities/category.fixture'
import type { CategoryItem } from '@entities/category.type'
import { PUBLIC_POST_FIXTURES } from '@entities/post.logic'
import { TAG_FIXTURES } from '@entities/tag.fixture'
import type { TagItem } from '@entities/tag.type'
import type { MockState } from '@lib/mock/variant.constant'

export const queryCategoryList = (state: MockState): CategoryItem[] => {
    if (state === 'empty') return []

    return CATEGORY_FIXTURES.map((category) => ({
        ...category,
        postCount: PUBLIC_POST_FIXTURES.filter((post) => post.categoryId === category.categoryId).length,
    }))
}

export const queryTagList = (state: MockState): TagItem[] => {
    if (state === 'empty') return []

    return TAG_FIXTURES.map((tag) => ({
        ...tag,
        postCount: PUBLIC_POST_FIXTURES.filter((post) => post.tags.some((item) => item.tagId === tag.tagId)).length,
    }))
}
