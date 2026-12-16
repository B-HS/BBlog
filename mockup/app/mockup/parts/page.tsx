import type { Metadata } from 'next'
import Link from 'next/link'
import { Ellipsis, Eye, ImageIcon, List, PenLine, TableOfContents } from 'lucide-react'
import type { FC, ReactNode } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@sharpening/shadcn/components/dropdown-menu'
import { GoToTopRail } from '@sharpening/shadcn/components/go-to-top'
import { Marker } from '@sharpening/shadcn/components/marker'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@sharpening/shadcn/components/table'
import { cn } from '@sharpening/shadcn/lib/cn'
import { queryCategoryList } from '@entities/category-tag.logic'
import { MESSAGE_HOME_SIZE } from '@entities/message.constant'
import { queryMessagePage } from '@entities/message.logic'
import { SPECIAL_POST_ID } from '@entities/post-special.constant'
import { queryPostList } from '@entities/post.logic'
import { CountText } from '@features/state/count-text'
import { formatDate, formatDateTime } from '@lib/format/date'
import { OWNER_USER_ID, PAGE_SIZE } from '@lib/constants'
import { SiteMain } from '@lib/layout/site-main'
import { SITE_SPLIT, SITE_TRACK, SITE_TRACK_SIZE } from '@lib/layout/site-track.constant'
import { LinkRow } from '@widgets/link-row/link-row'
import { LinkRowList } from '@widgets/link-row/link-row-list'
import { OwnerCard } from '@widgets/owner/owner-card'
import { PageBar } from '@widgets/page-bar/page-bar'
import { PageBarTrail } from '@widgets/page-bar/page-bar-trail'
import { PostCard } from '@widgets/post-card/post-card'
import { PostCardMatrix } from '@widgets/post-card/post-card-matrix'
import { PostCardSkeleton } from '@widgets/post-card/post-card-skeleton'
import { SectionBar } from '@widgets/section-bar/section-bar'
import { SiteFooter } from '@widgets/site-footer/site-footer'
import { RouteErrorPanel } from '@widgets/state/route-error-panel'

export const metadata: Metadata = { title: '공용 부품' }

const ALL_POSTS_LIMIT = 100
const NOTICE_LIMIT = 3
const PART_SECTION_COUNT = 7
const SPEC_GRID_CLASS = cn('grid gap-px border-b border-border bg-border bg-clip-padding', SITE_SPLIT.XL_RAIL_CELL_GRID)
const VARIANT_COLUMNS = { 'base': 1, 'lg': 2, 'xl': 3, '3xl': 4, '4xl': 6 } as const
const SKELETON_COMPARE_COLUMNS = { 'base': 1, 'lg': 2, '3xl': 4 } as const
const SLOT_BUTTON_CLASS = 'text-muted-foreground hover:text-foreground'

const TRACK_ROWS = [
    { name: 'RAIL', role: '브랜드 셀 · 페이지 바 첫 셀 · 필터 레일', className: SITE_TRACK.RAIL, size: '144 / 256', line: '왼쪽 143 · 255' },
    { name: 'NAV_CELL', role: '헤더 내비 셀', className: SITE_TRACK.NAV_CELL, size: '40 / 44 / 232', line: 'xl 왼쪽 487 · 719' },
    { name: 'TEXT', role: '줄 끝 문구 셀(첫째 · 셋째)', className: SITE_TRACK.TEXT, size: '40 / 80', line: '오른쪽 40 · 120 / 80 · 204' },
    { name: 'ICON', role: '줄 끝 아이콘 셀(둘째)', className: SITE_TRACK.ICON, size: '40 / 44', line: '오른쪽 80 / 124' },
    { name: 'LINK', role: '구역 바 링크 셀', className: SITE_TRACK.LINK, size: '80', line: '열 오른쪽 끝에서 80' },
] as const

const SIZE_ROWS = [
    { name: 'RAIL', value: SITE_TRACK_SIZE.RAIL, line: '255' },
    { name: 'RAIL_CELL', value: SITE_TRACK_SIZE.RAIL_CELL, line: '487' },
    { name: 'RAIL_TWO_CELLS', value: SITE_TRACK_SIZE.RAIL_TWO_CELLS, line: '719' },
    { name: 'GUTTER', value: SITE_TRACK_SIZE.GUTTER, line: '격자 틈 1px' },
] as const

type PartsSectionProps = { index: string; id: string; title: string; className?: string; children: ReactNode }

const PartsSection: FC<PartsSectionProps> = ({ index, id, title, className, children }) => (
    <section aria-labelledby={`parts-${id}`} className={cn('flex flex-col', className)}>
        <SectionBar eyebrow={index} title={title} titleId={`parts-${id}`} className='bg-sidebar' />
        {children}
    </section>
)

type PartsNotesProps = { path: string; notes: readonly string[]; className?: string }

const PartsNotes: FC<PartsNotesProps> = ({ path, notes, className }) => (
    <div className={cn('flex min-w-0 flex-col gap-3 bg-card px-3.5 py-3.5', className)}>
        <p className='truncate font-mono text-2xs text-muted-foreground'>{path}</p>
        <ul className='flex flex-col gap-1.5 text-xs leading-relaxed text-foreground'>
            {notes.map((note) => (
                <li key={note} className='flex gap-2'>
                    <span aria-hidden='true' className='text-muted-foreground'>
                        ·
                    </span>
                    <span className='min-w-0'>{note}</span>
                </li>
            ))}
        </ul>
    </div>
)

const MockupPartsPage = async () => {
    const adminPosts = queryPostList({ limit: ALL_POSTS_LIMIT, view: 'summary' }, 'admin', 'normal').data
    const publicPage = queryPostList({ limit: PAGE_SIZE, view: 'summary' }, 'guest', 'normal')
    const notices = queryPostList({ limit: NOTICE_LIMIT, isNotice: true, view: 'summary' }, 'guest', 'normal').data
    const categories = queryCategoryList('normal')
        .filter((category) => category.postCount > 0)
        .toSorted((a, b) => b.postCount - a.postCount || a.categoryId - b.categoryId)
    const logs = queryMessagePage(OWNER_USER_ID, 1, MESSAGE_HOME_SIZE, 'normal')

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
    const longPost = findPost(SPECIAL_POST_ID.LONG)

    return (
        <>
            <SiteMain data-page='mockup-parts'>
                <PageBar
                    eyebrow='MOCKUP'
                    title='공용 부품'
                    count={PART_SECTION_COUNT}
                    countUnit='종'
                    endActions={[
                        <Button key='index' asChild variant='ghost' size='bar-sm' className={SLOT_BUTTON_CLASS}>
                            <Link href='/mockup' aria-label='시안 목차'>
                                <TableOfContents aria-hidden='true' />
                                <span className='hidden sm:inline'>시안 목차</span>
                            </Link>
                        </Button>,
                    ]}
                />

                <PartsSection index='01' id='page-bar' title='페이지 바 · 트랙'>
                    <PageBar eyebrow='ARCHIVE' title='글' titleTag='h2' count={publicPage.pagination.total} countUnit='편' />
                    <PageBar
                        eyebrow='ARTICLE'
                        endActions={[
                            <Button key='edit' asChild variant='ghost' size='bar-sm' className={SLOT_BUTTON_CLASS}>
                                <Link href={`/edit/${SPECIAL_POST_ID.LONG}`} aria-label='글 수정'>
                                    <PenLine aria-hidden='true' />
                                    <span className='hidden sm:inline'>수정</span>
                                </Link>
                            </Button>,
                            <DropdownMenu key='more' modal={false}>
                                <DropdownMenuTrigger asChild>
                                    <Button type='button' variant='ghost' size='bar-icon' aria-label='글 관리 더보기' className={SLOT_BUTTON_CLASS}>
                                        <Ellipsis aria-hidden='true' className='size-4' />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align='end' className='min-w-44'>
                                    <DropdownMenuItem asChild>
                                        <Link href={`/article/${SPECIAL_POST_ID.LONG}`}>
                                            <Eye aria-hidden='true' />글 보기
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link href={`/article?categoryId=${longPost?.categoryId}`}>
                                            <List aria-hidden='true' />
                                            같은 카테고리 글
                                        </Link>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>,
                        ]}>
                        <PageBarTrail
                            items={[
                                { label: '글', href: '/article' },
                                { label: longPost?.categoryName ?? '', href: `/article?categoryId=${longPost?.categoryId}` },
                            ]}
                            back={{ label: '글 목록', href: '/article' }}
                        />
                    </PageBar>
                    <PageBar
                        eyebrow={`EDIT · #${SPECIAL_POST_ID.LONG}`}
                        title='글 수정'
                        titleTag='h2'
                        endActions={[
                            <Button key='view' asChild variant='ghost' size='bar-sm' className={SLOT_BUTTON_CLASS}>
                                <Link href={`/article/${SPECIAL_POST_ID.LONG}`} aria-label='글 보기'>
                                    <Eye aria-hidden='true' />
                                    <span className='hidden sm:inline'>글 보기</span>
                                </Link>
                            </Button>,
                            <Button key='write' asChild variant='ghost' size='bar-icon' className={SLOT_BUTTON_CLASS}>
                                <Link href='/write' aria-label='새 글'>
                                    <PenLine aria-hidden='true' />
                                </Link>
                            </Button>,
                            <Button key='list' asChild variant='ghost' size='bar-sm' className={SLOT_BUTTON_CLASS}>
                                <Link href='/article' aria-label='글 목록'>
                                    <List aria-hidden='true' />
                                    <span className='hidden sm:inline'>목록</span>
                                </Link>
                            </Button>,
                        ]}
                    />
                    <div className={SPEC_GRID_CLASS}>
                        <PartsNotes
                            path='@widgets/page-bar/page-bar · @lib/layout/site-track.constant'
                            notes={[
                                'endActions 는 줄 끝에서부터 순서대로 문구 셀(80) · 아이콘 셀(44) · 문구 셀(80)에 놓인다. 헤더의 로그인 · 아바타, 테마, 글쓰기와 같은 선이다.',
                                'sm 미만은 세 칸 모두 40 이다. 문구는 hidden sm:inline 으로 숨기고 아이콘만 남긴다.',
                                '셀의 선은 PageBar 가 그린다. 넘기는 버튼에는 border 를 주지 않는다.',
                                '위 세 바의 첫 셀 선(255)과 줄 끝 선(80 · 124 · 204)이 헤더와 같은 x 에 있다.',
                            ]}
                        />
                        <div className='flex min-w-0 flex-col bg-card'>
                            <Table className='min-w-160'>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className='ps-3.5'>SITE_TRACK</TableHead>
                                        <TableHead>쓰는 곳</TableHead>
                                        <TableHead>클래스</TableHead>
                                        <TableHead>폭</TableHead>
                                        <TableHead className='pe-3.5'>선</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {TRACK_ROWS.map((row) => (
                                        <TableRow key={row.name}>
                                            <TableCell className='ps-3.5 font-mono'>{row.name}</TableCell>
                                            <TableCell className='text-muted-foreground'>{row.role}</TableCell>
                                            <TableCell className='font-mono text-2xs'>{row.className}</TableCell>
                                            <TableCell className='font-mono'>{row.size}</TableCell>
                                            <TableCell className='pe-3.5 font-mono text-muted-foreground'>{row.line}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                            <Table className='min-w-160 border-t border-border'>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className='ps-3.5'>SITE_TRACK_SIZE</TableHead>
                                        <TableHead>값</TableHead>
                                        <TableHead className='pe-3.5'>xl 선</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {SIZE_ROWS.map((row) => (
                                        <TableRow key={row.name}>
                                            <TableCell className='ps-3.5 font-mono'>{row.name}</TableCell>
                                            <TableCell className='font-mono text-2xs'>{row.value}</TableCell>
                                            <TableCell className='pe-3.5 font-mono text-muted-foreground'>{row.line}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                </PartsSection>

                <PartsSection index='02' id='section-bar' title='구역 바 · 링크 행'>
                    <div className={SPEC_GRID_CLASS}>
                        <div className='flex min-w-0 flex-col gap-px bg-border'>
                            <section aria-labelledby='parts-notice' className='flex min-w-0 flex-col bg-card'>
                                <SectionBar
                                    eyebrow='NOTICE'
                                    title='공지'
                                    titleId='parts-notice'
                                    headingTag='h3'
                                    count={notices.length}
                                    action={{ href: '/article?notice=true', ariaLabel: '공지 전체' }}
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
                            <section aria-labelledby='parts-topics' className='flex min-w-0 flex-1 flex-col bg-card'>
                                <SectionBar
                                    eyebrow='TOPICS'
                                    title='주제'
                                    titleId='parts-topics'
                                    headingTag='h3'
                                    count={categories.length}
                                    action={{ href: '/article', ariaLabel: '글 전체' }}
                                />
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
                        </div>
                        <div className='flex min-w-0 flex-col gap-px bg-border'>
                            <section aria-labelledby='parts-log' className='flex min-w-0 flex-col bg-card'>
                                <SectionBar
                                    eyebrow='LOG'
                                    title='최근 로그'
                                    titleId='parts-log'
                                    headingTag='h3'
                                    count={logs.totalElements}
                                    action={{ href: '/log', ariaLabel: '로그 전체' }}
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
                            <PartsNotes
                                path='@widgets/section-bar/section-bar · @widgets/link-row/link-row'
                                className='flex-1'
                                notes={[
                                    'action 링크 셀은 폭 80 으로 고정이다. 같은 열에 쌓인 구역 바(공지 · 주제)의 링크 셀 선이 한 줄로 이어진다.',
                                    "문구 기본값은 '전체' 이고, 화면 읽기용 이름은 ariaLabel 로 준다(예: '공지 전체').",
                                    'count 는 숫자면 CountText 로 그리고, ReactNode 면 그대로 그린다(실시간 수량용).',
                                    'end 는 링크 셀 왼쪽에 붙는다. 링크 셀이 늘 줄 끝에 있어 선이 흔들리지 않는다.',
                                ]}
                            />
                        </div>
                    </div>
                </PartsSection>

                <PartsSection index='03' id='post-card' title='글 카드 · 일반, 공지, 초안, 숨김, 긴 제목, 태그 없음'>
                    <div className={SPEC_GRID_CLASS}>
                        <PartsNotes
                            path='@widgets/post-card/post-card · post-card-matrix'
                            notes={[
                                'xl 이상에서 같은 폭의 카드 열은 주 분할선(487)의 오른쪽 영역 안에서만 나눈다.',
                                '매트릭스는 칸이 border-e · border-b 를 갖고 바깥 네 변에는 선이 없다. 마지막 줄의 빈 칸에도 선이 깨지지 않는다.',
                                '초안은 warning 배지, 숨김은 outline 배지와 흐림, 공지는 NOTICE 표식과 틴트다.',
                            ]}
                        />
                        <PostCardMatrix columns={VARIANT_COLUMNS} label='글 카드 변형'>
                            {variantPosts.map((post) => (
                                <PostCard key={post.postId} post={post} />
                            ))}
                        </PostCardMatrix>
                    </div>
                </PartsSection>

                <PartsSection index='04' id='skeleton' title='카드 스켈레톤 · 실제 카드와 높이 비교'>
                    <div className={SPEC_GRID_CLASS}>
                        <PartsNotes
                            path='@widgets/post-card/post-card-skeleton'
                            notes={[
                                '제목 한 줄 · 발췌 두 줄 · 태그 띠로 실제 카드(제목 한 줄)와 높이가 같다. 태그 없는 카드는 hasTags={false} 로 맞춘다.',
                                '제목이 두 줄로 접히는 폭에서는 같은 행의 카드 높이에 맞춰 늘어난다.',
                            ]}
                        />
                        <PostCardMatrix columns={SKELETON_COMPARE_COLUMNS} label='스켈레톤 비교'>
                            {publicPage.data.slice(0, 1).map((post) => (
                                <PostCard key={post.postId} post={post} />
                            ))}
                            <PostCardSkeleton />
                            {variantPosts.slice(-1).map((post) => (
                                <PostCard key={post.postId} post={post} />
                            ))}
                            <PostCardSkeleton hasTags={false} />
                        </PostCardMatrix>
                    </div>
                </PartsSection>

                <PartsSection index='05' id='owner-card' title='주인 카드 · 상세 부가 열'>
                    <div className='grid gap-px border-b border-border bg-border bg-clip-padding lg:grid-cols-[calc(var(--sp-dim-sidebar-width)_-_var(--sp-space-gutter))_minmax(0,1fr)]'>
                        <OwnerCard />
                        <PartsNotes
                            path='@widgets/owner/owner-card'
                            notes={[
                                '상세의 작성자 카드로만 쓴다. 홈은 1차 검토(R1-2)에 따라 주인 카드를 두지 않는다.',
                                '상세의 부가 열은 lg 이상에서 레일 폭(256)이다(2차 검토 R2-1). 이 견본도 같은 폭으로 보인다. 역할 배지는 이름 아래로 접히고, 링크 행은 라벨 · 주소 · 바깥 링크 표식이 한 줄에 들어간다.',
                                'stats · adminPostCounts prop 은 홈이 옮겨 간 뒤 쓰는 곳이 없다. 통합 단계에서 지울 후보다.',
                                '외곽선이 없어 격자 칸 안에 그대로 둔다.',
                            ]}
                        />
                    </div>
                </PartsSection>

                <PartsSection index='06' id='route-error' title='라우트 오류 · RouteErrorPanel'>
                    <div className={SPEC_GRID_CLASS}>
                        <PartsNotes
                            path='@widgets/state/route-error-panel'
                            notes={[
                                'state=error 화면은 페이지 바 뒤에 이 패널만 둔다. 패널이 남는 높이를 채운다.',
                                'global-error 처럼 소프트 내비게이션으로 풀리지 않는 경계는 isHardHomeNavigation 으로 홈으로를 a 요소로 바꾼다.',
                            ]}
                        />
                        <RouteErrorPanel headingTag='h3' />
                    </div>
                </PartsSection>

                <PartsSection index='07' id='site-footer' title='푸터 · 이 화면 맨 아래' className='flex-1'>
                    <div className={cn(SPEC_GRID_CLASS, 'flex-1')}>
                        <PartsNotes
                            path='@widgets/site-footer/site-footer · @lib/layout/site-main'
                            notes={[
                                '푸터는 홈만 그린다. 순서는 SiteMain(내용) → SiteFooter → GoToTopRail 이다.',
                                '열은 md 에서 1/2 | 1/2(홈 2열과 같은 선), xl 에서 레일 + 셀(487) | 1fr 이다. 소개 칸은 홈 첫 칸과 겹치지 않게 빼고, 저작권은 맨 아래 한 줄로 둔다.',
                                'TOOLS 칸은 lg 2열, 2xl 3열, 3xl 4열, 4xl 5열로 홈 최근 글 카드 열과 같은 선에서 나눈다.',
                                '마지막 블록의 아랫선은 SiteMain 이 잘라 내고 푸터 · 레일의 윗선 하나만 남는다.',
                            ]}
                        />
                        <div className='flex min-w-0 flex-col gap-1.5 bg-card px-3.5 py-3.5 text-xs leading-relaxed text-muted-foreground'>
                            <p>이 견본도 홈과 같은 구조로 끝난다. 아래 푸터의 xl 분할선이 헤더 글 셀의 487 선과 같은 x 에 있다.</p>
                            <p>마지막 구역이 flex-1 로 남는 높이를 받아, 내용이 화면보다 짧아도 열의 선이 푸터까지 이어진다.</p>
                        </div>
                    </div>
                </PartsSection>
            </SiteMain>
            <SiteFooter />
            <GoToTopRail />
        </>
    )
}

export default MockupPartsPage
