const POST_ID_PATTERN = /^[1-9]\d*$/

export const parseEditorPostId = (value: string) => {
    if (!POST_ID_PATTERN.test(value)) return null

    const postId = Number(value)
    return Number.isSafeInteger(postId) ? postId : null
}
