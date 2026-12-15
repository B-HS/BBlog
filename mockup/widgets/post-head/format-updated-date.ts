import { formatDate } from '@lib/format/date'

export const formatUpdatedDate = (createdAt: string, updatedAt?: string) => {
    if (!updatedAt) return undefined

    const updatedDate = formatDate(updatedAt)

    return updatedDate === formatDate(createdAt) ? undefined : updatedDate
}
