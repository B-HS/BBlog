const DEFAULT_SITE_URL = 'https://blog.gumyo.net'
const TRAILING_SLASH_PATTERN = /\/+$/

export const OWNER_USER_ID = 'qvYQiIyr480ya9GMqUhuxENjnfLBrvxS'

export const SITE_URL = (process.env.SITE_URL ?? DEFAULT_SITE_URL).replace(TRAILING_SLASH_PATTERN, '')

export const GA_MEASUREMENT_ID = 'G-ZPL25Q1YDG'

export const GTM_CONTAINER_ID = 'GTM-TNCMGPK8'
