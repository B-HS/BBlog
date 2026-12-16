const LOG_PAGE_PARAM_PATTERN = /^[1-9]\d{0,5}$/

export const parseLogPageParam = (value: string) => (LOG_PAGE_PARAM_PATTERN.test(value) ? Number(value) : null)
