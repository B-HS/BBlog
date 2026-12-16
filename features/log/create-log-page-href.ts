import { LOG_FIRST_PAGE } from '@features/log/log-feed.constant'

export const createLogPageHref = (page: number) => (page <= LOG_FIRST_PAGE ? '/log' : `/log/page/${page}`)
