import 'server-only'
import { getCategoryList } from '@entities/category'
import { getMessagePage } from '@entities/message'
import { getPostList } from '@entities/post'

const FIRST_PAGE = 1
const COUNT_ONLY_LIMIT = 1

export const getHomeStats = async () => {
    const [notices, posts, messages, categories] = await Promise.all([
        getPostList({ limit: COUNT_ONLY_LIMIT, isNotice: 'true' }),
        getPostList({ limit: COUNT_ONLY_LIMIT, isNotice: 'false' }),
        getMessagePage(FIRST_PAGE),
        getCategoryList(),
    ])

    return {
        postCount: notices.pagination.total + posts.pagination.total,
        logCount: messages.totalElements,
        topicCount: categories.filter((category) => category.postCount > 0).length,
    }
}
