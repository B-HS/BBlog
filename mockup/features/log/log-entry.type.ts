export type LogEntryImage = {
    id: string
    url: string
    width: number | null
    height: number | null
}

export type LogEntry = {
    id: string
    authorName: string
    createdAt: string
    createdAtLabel: string
    body: string
    images: LogEntryImage[]
}
