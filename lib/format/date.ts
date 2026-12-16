const KST_OFFSET_MS = 9 * 60 * 60 * 1000
const KST_OFFSET_SUFFIX = '+09:00'
const DATE_PART_LENGTH = 2

const padDatePart = (value: number) => String(value).padStart(DATE_PART_LENGTH, '0')

const toKstParts = (isoDate: string) => {
    const kst = new Date(Date.parse(isoDate) + KST_OFFSET_MS)

    return {
        year: kst.getUTCFullYear(),
        month: padDatePart(kst.getUTCMonth() + 1),
        day: padDatePart(kst.getUTCDate()),
        hour: padDatePart(kst.getUTCHours()),
        minute: padDatePart(kst.getUTCMinutes()),
        second: padDatePart(kst.getUTCSeconds()),
    }
}

export const formatDate = (isoDate: string) => {
    const { year, month, day } = toKstParts(isoDate)

    return `${year}.${month}.${day}`
}

export const formatDateTime = (isoDate: string) => {
    const { year, month, day, hour, minute } = toKstParts(isoDate)

    return `${year}.${month}.${day} ${hour}:${minute}`
}

export const formatKstIso = (isoDate: string) => {
    const { year, month, day, hour, minute, second } = toKstParts(isoDate)

    return `${year}-${month}-${day}T${hour}:${minute}:${second}${KST_OFFSET_SUFFIX}`
}
