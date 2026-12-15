import type { Metadata } from 'next'
import Link from 'next/link'
import { ImageIcon, PenLine } from 'lucide-react'
import type { FC, ReactNode } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { GoToTopRail } from '@sharpening/shadcn/components/go-to-top'
import { Marker } from '@sharpening/shadcn/components/marker'
import { queryCategoryList } from '@entities/category-tag.logic'
import { getHomeStats } from '@entities/home.mock'
import { MESSAGE_HOME_SIZE } from '@entities/message.constant'
import { queryMessagePage } from '@entities/message.logic'
import { SPECIAL_POST_ID } from '@entities/post-special.constant'
import { queryPostList } from '@entities/post.logic'
import { CountText } from '@features/state/count-text'
import { formatDate, formatDateTime } from '@lib/format/date'
import { OWNER_USER_ID, PAGE_SIZE } from '@lib/constants'
import { LinkRow } from '@widgets/link-row/link-row'
import { LinkRowList } from '@widgets/link-row/link-row-list'
import { OwnerCard } from '@widgets/owner/owner-card'
import { PageBar } from '@widgets/page-bar/page-bar'
import { PageBarTrail } from '@widgets/page-bar/page-bar-trail'
import { PostCard } from '@widgets/post-card/post-card'
import { POST_CARD_MATRIX_COLUMNS } from '@widgets/post-card/post-card-matrix-columns.constant'
import { PostCardMatrix } from '@widgets/post-card/post-card-matrix'
import { PostCardSkeleton } from '@widgets/post-card/post-card-skeleton'
import { SectionBar } from '@widgets/section-bar/section-bar'
import { RouteErrorPanel } from '@widgets/state/route-error-panel'

export const metadata: Metadata = { title: '공용 부품' }

const ALL_POSTS_LIMIT = 100
const NOTICE_LIMIT = 3
const LAST_LIST_PAGE = 4
const PART_TYPE_COUNT = 9
const VARIANT_COLUMNS = { 'base': 1, 'md': 2, 'xl': 3, '3xl': 6 } as const
const SKELETON_COMPARE_COLUMNS = { base: 1, md: 2, xl: 4 } as const

type PartsSectionProps = { index: string; id: string; title: string; path: string; children: ReactNode }

const PartsSection: FC<PartsSectionProps> = ({ index, id, title, path, children }) => (
    <section aria-labelledby={`parts-${id}`} className='flex flex-col'>
        <SectionBar
            eyebrow={index}
            title={title}
            titleId={`parts-${id}`}
            className='bg-sidebar'
            end={
                <span className='hidden min-w-0 items-center border-s border-border px-3.5 font-mono text-2xs text-muted-foreground md:flex'>
                    <span className='truncate'>{path}</span>
                </span>
            }
        />
        {children}
    </section>
)

const MockupPartsPage = async () => {
    const adminPosts = queryPostList({ limit: ALL_POSTS_LIMIT, view: 'summary' }, 'admin', 'normal').data
    const publicPage = queryPostList({ limit: PAGE_SIZE, view: 'summary' }, 'guest', 'normal')
    const lastPage = queryPostList({ limit: PAGE_SIZE, page: LAST_LIST_PAGE, view: 'summary' }, 'guest', 'normal')
    const notices = queryPostList({ limit: NOTICE_LIMIT, isNotice: true, view: 'summary' }, 'guest', 'normal').data
    const categories = queryCategoryList('normal')
        .filter((category) => category.postCount > 0)
        .toSorted((a, b) => b.postCount - a.postCount || a.categoryId - b.categoryId)
    const logs = queryMessagePage(OWNER_USER_ID, 1, MESSAGE_HOME_SIZE, 'normal')
    const homeStats = await getHomeStats()

    const findPost = (postId: number) => adminPosts.find((post) => post.postId === postId)
    const publicPosts = adminPosts.filter((post) => post.isPublished && !post.isHide && !post.isNotice)
    const longestTitlePost = publicPosts.toSorted((a, b) => b.title.length - a.title.length)[0]
    const variantPosts = [
        findPost(SPECIAL_POST_ID.LATEST),
        findPost(SPECIAL_POST_ID.NOTICE_REDESIGN),
        findPost(SPECIAL_POST_ID.DRAFT),
        findPost(SPECIAL_POST_ID.HIDDEN),
        longestTitlePost,
        findPost(SPECIAL_POST_ID.NOTICE_COMMENT_POLICY),
    ].filter((post) => post !== undefined)
    const adminPostCounts = {
        draftCount: adminPosts.filter((post) => !post.isPublished).length,
        hiddenCount: adminPosts.filter((post) => post.isHide).length,
    }
    const longPost = findPost(SPECIAL_POST_ID.LONG)

    return (
        <>
            <main data-slot='mockup-parts' className='flex flex-1 flex-col'>
                <PageBar
                    eyebrow='MOCKUP'
                    title='공용 부품'
                    count={PART_TYPE_COUNT}
                    countUnit='종'
                    actions={
                        <Button
                            asChild
                            variant='ghost'
                            size='bar-sm'
                            className='border-s border-border px-3.5 text-muted-foreground hover:text-foreground'>
                            <Link href='/mockup'>시안 목차</Link>
                        </Button>
                    }
                />

                <PartsSection index='01' id='page-bar' title='페이지 바 · PageBar, PageBarTrail' path='@widgets/page-bar/page-bar'>
                    <PageBar eyebrow='ARCHIVE' title='글' titleTag='h2' count={publicPage.pagination.total} countUnit='편' />
                    <PageBar
                        eyebrow='ARTICLE'
                        actions={
                            <Button asChild variant='ghost' size='bar-sm' className='border-s border-border px-3.5'>
                                <Link href={`/edit/${SPECIAL_POST_ID.LONG}`} aria-label='수정'>
                                    <PenLine aria-hidden='true' />
                                    <span className='hidden sm:inline'>수정</span>
                                </Link>
                            </Button>
                        }>
                        <PageBarTrail
                            items={[
                                { label: '글', href: '/article' },
                                { label: longPost?.categoryName ?? '', href: `/article?categoryId=${longPost?.categoryId}` },
                            ]}
                            back={{ label: '글 목록', href: '/article' }}
                        />
                    </PageBar>
                    <PageBar eyebrow='LOG' title='로그' titleTag='h2' count={logs.totalElements} countUnit='개' />
                </PartsSection>

                <PartsSection index='02' id='section-bar' title='구역 바 · 링크 행 · SectionBar, LinkRow' path='@widgets/link-row/link-row'>
                    <div className='grid gap-px border-b border-border bg-border xl:grid-cols-3'>
                        <section aria-labelledby='parts-notice' className='flex min-w-0 flex-col bg-card'>
                            <SectionBar
                                eyebrow='NOTICE'
                                title='공지'
                                titleId='parts-notice'
                                headingTag='h3'
                                count={notices.length}
                                action={{ label: '공지 전체', href: '/article?notice=true' }}
                            />
                            <LinkRowList>
                                {notices.map((post) => (
                                    <LinkRow
                                        key={post.postId}
                                        href={`/article/${post.postId}`}
                                        leading={<Marker label='NOTICE' />}
                                        title={post.title}
                                        trailing={
                                            <time dateTime={post.createdAt} className='font-mono tabular-nums'>
                                                {formatDate(post.createdAt)}
                                            </time>
                                        }
                                    />
                                ))}
                            </LinkRowList>
                        </section>
                        <section aria-labelledby='parts-topics' className='flex min-w-0 flex-col bg-card'>
                            <SectionBar eyebrow='TOPICS' title='주제' titleId='parts-topics' headingTag='h3' count={categories.length} />
                            <LinkRowList>
                                {categories.map((category) => (
                                    <LinkRow
                                        key={category.categoryId}
                                        href={`/article?categoryId=${category.categoryId}`}
                                        title={category.category}
                                        trailing={<CountText value={category.postCount} unit='편' />}
                                    />
                                ))}
                            </LinkRowList>
                        </section>
                        <section aria-labelledby='parts-log' className='flex min-w-0 flex-col bg-card'>
                            <SectionBar
                                eyebrow='LOG'
                                title='최근 로그'
                                titleId='parts-log'
                                headingTag='h3'
                                count={logs.totalElements}
                                action={{ label: '로그 전체', href: '/log' }}
                            />
                            <LinkRowList>
                                {logs.content.map((message) => (
                                    <LinkRow
                                        key={message.id}
                                        href='/log'
                                        title={
                                            <time dateTime={message.createdAt} className='font-mono tabular-nums'>
                                                {formatDateTime(message.createdAt)}
                                            </time>
                                        }
                                        description={message.body}
                                        isDescriptionMultiline
                                        trailing={
                                            message.images.length > 0 ? (
                                                <span className='inline-flex items-center gap-1 leading-none [&_svg]:block [&_svg]:size-3 [&_svg]:shrink-0'>
                                                    <ImageIcon aria-hidden='true' />
                                                    이미지 <span className='font-mono tabular-nums'>{message.images.length}</span>
                                                </span>
                                            ) : null
                                        }
                                    />
                                ))}
                            </LinkRowList>
                        </section>
                    </div>
                </PartsSection>

                <PartsSection
                    index='03'
                    id='post-card'
                    title='글 카드 · 일반, 공지, 초안, 숨김, 긴 제목, 태그 없음'
                    path='@widgets/post-card/post-card'>
                    <PostCardMatrix columns={VARIANT_COLUMNS} label='글 카드 변형' className='border-b border-border'>
                        {variantPosts.map((post) => (
                            <PostCard key={post.postId} post={post} />
                        ))}
                    </PostCardMatrix>
                </PartsSection>

                <PartsSection index='04' id='matrix-full' title='매트릭스 · 12편 (목록 열 분할)' path='@widgets/post-card/post-card-matrix'>
                    <PostCardMatrix columns={POST_CARD_MATRIX_COLUMNS.LIST} label='글 12편' className='border-b border-border'>
                        {publicPage.data.map((post) => (
                            <PostCard key={post.postId} post={post} />
                        ))}
                    </PostCardMatrix>
                </PartsSection>

                <PartsSection index='05' id='matrix-last' title='매트릭스 · 마지막 쪽 6편 (빈 칸)' path='@widgets/post-card/post-card-matrix'>
                    <PostCardMatrix columns={POST_CARD_MATRIX_COLUMNS.LIST} label='마지막 쪽 6편' className='border-b border-border'>
                        {lastPage.data.map((post) => (
                            <PostCard key={post.postId} post={post} />
                        ))}
                    </PostCardMatrix>
                </PartsSection>

                <PartsSection index='06' id='skeleton' title='카드 스켈레톤 · 실제 카드와 높이 비교' path='@widgets/post-card/post-card-skeleton'>
                    <PostCardMatrix columns={SKELETON_COMPARE_COLUMNS} label='스켈레톤 비교' className='border-b border-border'>
                        {publicPage.data.slice(0, 1).map((post) => (
                            <PostCard key={post.postId} post={post} />
                        ))}
                        <PostCardSkeleton />
                        {variantPosts.slice(-1).map((post) => (
                            <PostCard key={post.postId} post={post} />
                        ))}
                        <PostCardSkeleton hasTags={false} />
                    </PostCardMatrix>
                </PartsSection>

                <PartsSection index='07' id='owner-card' title='주인 카드 · 통계 있음, 통계 없음, 관리 줄' path='@widgets/owner/owner-card'>
                    <div className='grid gap-px border-b border-border bg-border md:grid-cols-3'>
                        <div className='flex min-w-0 flex-col bg-card'>
                            <SectionBar title='홈 · 통계 있음' headingTag='h3' />
                            <OwnerCard stats={homeStats} />
                        </div>
                        <div className='flex min-w-0 flex-col bg-card'>
                            <SectionBar title='상세 · 통계 없음' headingTag='h3' />
                            <OwnerCard />
                        </div>
                        <div className='flex min-w-0 flex-col bg-card'>
                            <SectionBar title='홈 admin · 관리 줄' headingTag='h3' />
                            <OwnerCard stats={homeStats} adminPostCounts={adminPostCounts} />
                        </div>
                    </div>
                </PartsSection>

                <PartsSection index='08' id='route-error' title='라우트 오류 · RouteErrorPanel' path='@widgets/state/route-error-panel'>
                    <RouteErrorPanel headingTag='h3' />
                </PartsSection>
            </main>
            <GoToTopRail />
        </>
    )
}

export default MockupPartsPage
