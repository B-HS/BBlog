import { queryTagList } from '@entities/category-tag.logic'
import { getMockVariant } from '@lib/mock/variant'

export const getTagList = async () => {
    const { state } = await getMockVariant()

    return queryTagList(state)
}
