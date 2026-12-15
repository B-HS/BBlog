import Link from 'next/link'
import { FileText, PenLine } from 'lucide-react'
import type { FC } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { Empty } from '@sharpening/shadcn/components/empty'
import type { PostListItem } from '@entities/post.type'
import { getHomeLatestRevealClass } from '@widgets/home/get-home-latest-reveal-class'
import { HOME_LATEST_COLUMNS } from '@widgets/home/home-layout.constant'
import { PostCard } from '@widgets/post-card/post-card'
import { PostCardMatrix } from '@widgets/post-card/post-card-matrix'
import { SectionBar } from '@widgets/section-bar/section-bar'

const TITLE_ID = 'home-latest-title'

type HomeLatestSectionProps = {
    posts: readonly PostListItem[]
    total: number
    canWrite: boolean
    isStackEnd: boolean
}

export const HomeLatestSection: FC<HomeLatestSectionProps> = ({ posts, total, canWrite, isStackEnd }) => (
    <section data-slot='home-latest' aria-labelledby={TITLE_ID} className='flex flex-1 flex-col'>
        <SectionBar
            eyebrow='LATEST'
            title='최근 글'
            titleId={TITLE_ID}
            count={total}
            countUnit='편'
            action={total > 0 ? { href: '/article', ariaLabel: '글 전체' } : undefined}
        />
        {posts.length > 0 ? (
            <PostCardMatrix
                columns={HOME_LATEST_COLUMNS}
                label='최근 글'
                className={isStackEnd ? 'border-b border-border' : 'xl:border-b xl:border-border'}>
                {posts.map((post, index) => (
                    <PostCard key={post.postId} post={post} className={getHomeLatestRevealClass(index)} />
                ))}
            </PostCardMatrix>
        ) : (
            <Empty
                data-empty='home-latest'
                icon={<FileText aria-hidden='true' className='size-6' />}
                title='아직 공개된 글이 없습니다'
                description='첫 글이 올라오면 이곳에 최근 글이 최신순으로 보입니다.'
                action={
                    canWrite ? (
                        <Button asChild variant='outline' size='sm'>
                            <Link href='/write'>
                                <PenLine aria-hidden='true' />첫 글 쓰기
                            </Link>
                        </Button>
                    ) : undefined
                }
                className='min-h-72 flex-1'
            />
        )}
    </section>
)
