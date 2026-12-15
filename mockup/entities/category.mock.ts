import { queryCategoryList } from '@entities/category-tag.logic'
import { getMockVariant } from '@lib/mock/variant'

export const getCategoryList = async () => {
    const { state } = await getMockVariant()

    return queryCategoryList(state)
}
