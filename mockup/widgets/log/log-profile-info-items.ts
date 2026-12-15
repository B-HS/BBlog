import { LOG_INFO_ICON, LOG_PROFILE } from '@entities/owner.constant'

const isLogInfoIconId = (id: string): id is keyof typeof LOG_INFO_ICON => id in LOG_INFO_ICON

export const LOG_PROFILE_INFO_ITEMS = LOG_PROFILE.infoItems.map((item) => ({
    ...item,
    Icon: isLogInfoIconId(item.id) ? LOG_INFO_ICON[item.id] : null,
}))
