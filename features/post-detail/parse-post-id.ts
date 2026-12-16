const POST_ID_PATTERN = /^[1-9]\d*$/

/**
 * Reads a post id from a route segment. Only canonical positive integers pass, so `041`, `1.0` and `abc` are rejected.
 * @param value - raw `[id]` segment value
 * @returns the id, or `null` when the segment is not a canonical id
 */
export const parsePostId = (value: string) => {
    if (!POST_ID_PATTERN.test(value)) return null

    const postId = Number(value)

    return Number.isSafeInteger(postId) ? postId : null
}
