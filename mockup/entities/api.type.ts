export type IsoDateString = string

export type Paginated<T> = {
    data: T[]
    pagination: { page: number; limit: number; total: number; totalPages: number }
}

export type PostCountApi02 = { postCount: number }
