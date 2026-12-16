type SearchParamValue = string | number | undefined

export const createSearchParams = (params: Record<string, SearchParamValue>) =>
    new URLSearchParams(Object.entries(params).flatMap(([key, value]) => (value === undefined || value === '' ? [] : [[key, String(value)]])))
