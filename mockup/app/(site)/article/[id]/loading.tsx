import { SiteMain } from '@lib/layout/site-main'
import { POST_DETAIL_PAGE_ID } from '@widgets/post-detail/post-detail-layout.constant'
import { PostDetailSkeleton } from '@widgets/post-detail/post-detail-skeleton'

const ArticleDetailLoading = () => (
    <SiteMain data-page={POST_DETAIL_PAGE_ID}>
        <PostDetailSkeleton />
    </SiteMain>
)

export default ArticleDetailLoading
