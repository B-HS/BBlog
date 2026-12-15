import Link from 'next/link'
import { FileText, PenLine } from 'lucide-react'
import type { FC } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { Empty } from '@sharpening/shadcn/components/empty'
import type { PostListItem } from '@entities/post.type'
import { HOME_MOBILE_HIDDEN_CLASS, HOME_MOBILE_POST_COUNT } from '@widgets/home/home-layout.constant'
import { HomeSectionMoreLink } from '@widgets/home/home-section-more-link'
import { PostCard } from '@widgets/post-card/post-card'
import { POST_CARD_MATRIX_COLUMNS } from '@widgets/post-card/post-card-matrix-columns.constant'
import { PostCardMatrix } from '@widgets/post-card/post-card-matrix'
import { SectionBar } from '@widgets/section-bar/section-bar'

const TITLE_ID = 'home-latest-title'

type HomeLatestSectionProps = {
    posts: readonly PostListItem[]
    total: number
    canWrite: boolean
}

export const HomeLatestSection: FC<HomeLatestSectionProps> = ({ posts, total, canWrite }) => (
    <section data-slot='home-latest' aria-labelledby={TITLE_ID} className='flex flex-col'>
        <SectionBar
            eyebrow='LATEST'
            title='최근 글'
            titleId={TITLE_ID}
            end={total > 0 ? <HomeSectionMoreLink href='/article' label='전체 글' count={total} unit='편' /> : undefined}
        />
        {posts.length > 0 ? (
            <PostCardMatrix columns={POST_CARD_MATRIX_COLUMNS.HOME} label='최근 글'>
                {posts.map((post, index) => (
                    <PostCard key={post.postId} post={post} className={index >= HOME_MOBILE_POST_COUNT ? HOME_MOBILE_HIDDEN_CLASS : undefined} />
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
                className='min-h-72'
            />
        )}
    </section>
)
