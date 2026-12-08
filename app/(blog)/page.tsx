import { getPostList } from '@entities/post'
import { LinkGroup } from '@features/common/link-group'
import { PageBar } from '@features/common/page-bar'
import { SectionBar } from '@features/common/section-bar'
import { INFORMATION_LINKS, TOOL_LINKS } from '@lib/constants'
import { GoToTopRail } from '@sharpening/shadcn/components/go-to-top'
import { PostList } from '@widgets/post/post-list'
import { FC } from 'react'

const Home: FC = async () => {
    const [notices, posts] = await Promise.all([getPostList({ limit: 3, offset: 0, isNotice: true }), getPostList({ limit: 6, offset: 0 })])

    return (
        <div className='flex min-h-0 flex-1 flex-col'>
            <PageBar label='HOME' title={process.env.SITE_NAME || 'Hyunseok Blog'} />
            <div className='flex min-h-0 flex-1 flex-col lg:flex-row'>
                <aside aria-label='링크 모음' className='flex shrink-0 flex-col bg-sidebar lg:w-rail lg:border-e'>
                    <LinkGroup title='Informations' links={INFORMATION_LINKS} />
                    <LinkGroup title='Tools' links={TOOL_LINKS} />
                </aside>
                <div className='flex min-w-0 flex-1 flex-col bg-background'>
                    <section aria-label='Notice' className='flex flex-col border-b border-border bg-card'>
                        <SectionBar title='Notice' />
                        <PostList posts={notices.data} />
                    </section>
                    <section aria-label='Recent Articles' className='flex flex-col bg-card'>
                        <SectionBar title='Recent Articles' />
                        <PostList posts={posts.data} />
                    </section>
                </div>
            </div>
            <GoToTopRail />
        </div>
    )
}

export default Home
