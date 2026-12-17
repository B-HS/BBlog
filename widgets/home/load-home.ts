import { getCategoryList } from '@entities/category'
import { getMessagePage } from '@entities/message'
import { getPostList } from '@entities/post'
import { getTagList } from '@entities/tag'
import { HOME_LATEST_LIMIT, HOME_LOG_MAX_LIMIT, HOME_NOTICE_LIMIT, HOME_TAG_LIMIT } from '@widgets/home/home-layout.constant'

const FIRST_LOG_PAGE = 1

export const loadHome = async () => {
    const [notices, recent, categories, tags, logPage] = await Promise.all([
        getPostList({ limit: HOME_NOTICE_LIMIT, isNotice: 'true' }),
        getPostList({ limit: HOME_LATEST_LIMIT, isNotice: 'false' }),
        getCategoryList(),
        getTagList(),
        getMessagePage(FIRST_LOG_PAGE),
    ])

    return {
        notices,
        recent,
        topics: categories.filter((category) => category.postCount > 0).toSorted((a, b) => b.postCount - a.postCount || a.categoryId - b.categoryId),
        tags: tags
            .filter((tag) => tag.postCount > 0)
            .toSorted((a, b) => b.postCount - a.postCount || a.tagId - b.tagId)
            .slice(0, HOME_TAG_LIMIT),
        logs: logPage.content.slice(0, HOME_LOG_MAX_LIMIT),
        logTotal: logPage.totalElements,
    }
}
