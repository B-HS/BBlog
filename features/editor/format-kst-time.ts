import { formatDateTime } from '@lib/format/date'

export const formatKstTime = (isoDate: string) => formatDateTime(isoDate).split(' ').at(-1) ?? ''
