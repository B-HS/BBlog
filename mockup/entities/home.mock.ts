import { getCategoryList } from '@entities/category.mock'
import type { HomeStats } from '@entities/home.type'
import { MESSAGE_HOME_SIZE } from '@entities/message.constant'
import { getMessagesByUserId } from '@entities/message.mock'
import { getPostList } from '@entities/post.mock'
import { OWNER_USER_ID } from '@lib/constants'
import { getMockVariant } from '@lib/mock/variant'

export const getHomeStats = async (): Promise<HomeStats> => {
    const [recent, notice, messages, categories] = await Promise.all([
        getPostList({ limit: 1, isNotice: false, isPublished: true, isHide: false, view: 'summary' }),
        getPostList({ limit: 1, isNotice: true, isPublished: true, isHide: false, view: 'summary' }),
        getMessagesByUserId(OWNER_USER_ID, 1, MESSAGE_HOME_SIZE),
        getCategoryList(),
    ])

    return {
        postCount: recent.pagination.total + notice.pagination.total,
        logCount: messages.totalElements,
        topicCount: categories.filter((category) => category.postCount > 0).length,
    }
}

export const getAdminPostCounts = async () => {
    const { viewer } = await getMockVariant()
    if (viewer !== 'admin') return { draftCount: 0, hiddenCount: 0 }

    const [drafts, hidden] = await Promise.all([
        getPostList({ limit: 1, isPublished: false, view: 'summary' }),
        getPostList({ limit: 1, isHide: true, view: 'summary' }),
    ])

    return { draftCount: drafts.pagination.total, hiddenCount: hidden.pagination.total }
}
