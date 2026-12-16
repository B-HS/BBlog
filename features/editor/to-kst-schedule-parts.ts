import { formatDateTime } from '@lib/format/date'

const DATE_SEPARATOR_PATTERN = /\./g

export const toKstScheduleParts = (isoDate: string) => {
    const [date = '', time = ''] = formatDateTime(isoDate).split(' ')

    return { date: date.replace(DATE_SEPARATOR_PATTERN, '-'), time }
}
