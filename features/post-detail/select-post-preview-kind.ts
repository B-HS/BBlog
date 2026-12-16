import type { PostDetail } from '@entities/post.schema'

/**
 * Picks the one state an admin preview announces, in the order draft, scheduled, working copy, hidden.
 * @param post - the stored post row, not the working copy
 * @param hasWorkingCopy - whether the preview shows a working copy of a published post
 * @returns the state to announce, or `null` for a public post shown as is
 */
export const selectPostPreviewKind = (post: Pick<PostDetail, 'status' | 'isHide'>, hasWorkingCopy: boolean) => {
    if (post.status === 'draft') return 'draft'
    if (post.status === 'scheduled') return 'scheduled'
    if (hasWorkingCopy) return 'revising'
    if (post.isHide) return 'hidden'

    return null
}
