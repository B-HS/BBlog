import { formatDate } from '@lib/format/date'

export const formatUpdatedDate = (publishedAt: string | null, updatedAt?: string) => {
    if (!publishedAt || !updatedAt || Date.parse(updatedAt) <= Date.parse(publishedAt)) return undefined

    const updatedDate = formatDate(updatedAt)

    return updatedDate === formatDate(publishedAt) ? undefined : updatedDate
}
