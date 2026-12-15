import type { Metadata } from 'next'
import Link from 'next/link'
import { Button } from '@sharpening/shadcn/components/button'
import { GoToTopRail } from '@sharpening/shadcn/components/go-to-top'
import { ScrollbarToc } from '@sharpening/shadcn/components/scrollbar-toc'
import { Typography } from '@sharpening/shadcn/components/typography'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { PostDetail } from '@entities/post.type'
import { renderMarkdown } from '@features/markdown/render-markdown'
import { PostHead } from '@widgets/post-head/post-head'
import { PostHeadFacts } from '@widgets/post-head/post-head-facts'
import { PostTagList } from '@widgets/post-head/post-tag-list'
import { PostProse } from '@widgets/post-prose/post-prose'

export const metadata: Metadata = { title: '본문 견본' }

const CODE_FENCE = '```'

const SAMPLE_MARKDOWN = [
    '블로그 본문은 지금도 remark 와 rehype 로 만든다. 이번 재디자인은 파이프라인의 단계와 sanitize 스키마를 그대로 두고, 출력 요소에 Sharpening 본문 타이포만 입힌다. 이 견본은 글에 나올 수 있는 마크다운 요소를 한 문서에 모아 두고 모양을 확인하기 위한 것이다.',
    '',
    '한 문단 안에 **굵게**, *기울임*, ~~취소선~~, `inline code`, [내부 링크](/article/12), [외부 링크](https://github.com/B-HS) 가 섞여 있다. 맨 주소 https://nextjs.org/docs 도 링크가 된다.',
    '줄을 한 번만 바꿔도 줄바꿈이 된다. remark-breaks 가 단일 개행을 br 로 바꾸기 때문이다.',
    '',
    '# 첫 단계 헤딩은 h2 로 그린다',
    '',
    '화면의 h1 은 글 제목 하나뿐이다. 본문의 `#` 은 h2 로, `##` 은 h3 으로 한 단계씩 내려 그리고, 크기와 구분선은 원래 단계의 모양을 따른다. `######` 는 더 내려갈 곳이 없어 h6 그대로다.',
    '',
    '## 두 번째 단계 헤딩',
    '',
    '두 번째 단계까지는 아래에 구분선이 붙는다. 섹션을 나누는 헤딩이 대부분 이 단계라서, 긴 글을 훑어 내릴 때 구분선이 쉼표 역할을 한다.',
    '',
    '### 세 번째 단계 헤딩',
    '',
    '세 번째 단계부터는 선 없이 글자 크기만 줄어든다.',
    '',
    '#### 네 번째 단계 헤딩',
    '',
    '네 번째 단계는 본문과 같은 크기에 굵기만 다르다.',
    '',
    '##### 다섯 번째 단계 헤딩',
    '',
    '###### 여섯 번째 단계 헤딩',
    '',
    '여섯 번째 단계는 흐린 색의 작은 라벨처럼 보인다.',
    '',
    '## [링크가 든 헤딩](https://unifiedjs.com)과 `코드가 든 헤딩`',
    '',
    '헤딩 안에 링크가 있어도 앵커가 겹치지 않는다. 헤딩에 마우스를 올리면 끝에 앵커 표시가 나타난다. 본문에서 [첫 단계 헤딩으로 이동](#첫-단계-헤딩은-h2-로-그린다)하는 해시 링크도 sanitize 가 붙인 접두에 맞춰 고쳐진다.',
    '',
    '## 목록',
    '',
    '- 순서 없는 목록의 첫 항목',
    '- 줄이 길어지면 들여쓰기를 지킨 채 다음 줄로 넘어가는지 보려고 일부러 길게 쓴 두 번째 항목이다. 한글은 어절 단위로 줄이 바뀌어야 한다.',
    '  - 중첩된 두 번째 단계',
    '    - 중첩된 세 번째 단계',
    '- 세 번째 항목',
    '',
    '1. 순서 있는 목록',
    '2. 두 번째 항목',
    '   1. 중첩된 순서 목록',
    '   2. 중첩된 두 번째 항목',
    '3. 세 번째 항목',
    '',
    '### 체크리스트',
    '',
    '- [x] 파이프라인 단계와 sanitize 스키마 유지',
    '- [x] 코드 블록을 `CodeBlock` 으로 교체',
    '- [ ] 실제 글의 문법 표본으로 다시 확인하기. 이 항목은 일부러 길게 써서 줄이 바뀌어도 체크 상자 옆 들여쓰기가 유지되는지 본다.',
    '- [ ] 이미지 크기 문법을 쓰는 글 찾기',
    '',
    '## 인용',
    '',
    '> 선은 한 요소가 한 번만 그린다.',
    '> 같은 인용 안에서 줄을 바꾸면 줄바꿈이 된다.',
    '>',
    '> 빈 줄 뒤에는 새 문단이 시작된다. 인용 안에서도 `inline code` 와 **굵게** 가 그대로 보인다.',
    '',
    '## 표',
    '',
    '| 단계 | 플러그인 | 역할 |',
    '| :--- | :--- | :--- |',
    '| 1 | `remark-parse` | 마크다운을 구문 트리로 읽는다 |',
    '| 2 | `remark-gfm` | 표, 취소선, 체크리스트, 맨 주소 링크, 각주를 더한다 |',
    '| 8 | `rehype-sanitize` | 허용 목록 밖의 태그와 속성을 지운다 |',
    '| 13 | `rehype-react` | 요소를 React 노드로 바꾸고 `pre` 를 `CodeBlock` 으로 그린다 |',
    '',
    '열이 많아 화면보다 넓은 표는 표 안에서만 가로로 스크롤된다.',
    '',
    '| 폭 | 헤더 | 목록 열 | 상세 배치 | 목차 | 에디터 | 로그인 | 푸터 |',
    '| ---: | :---: | :---: | :--- | :--- | :--- | :--- | :--- |',
    '| 380 | 40px | 1 | 1열 | 접이식 | 탭 | 1열 | 1열 |',
    '| 1280 | 44px | 3 | 8 / 4 | 레일 | 3분할 | 2열 | 3열 |',
    '| 2560 | 44px | 4 | 6 · 3 · 3 | 레일 | 3분할 | 3열 | 3열 |',
    '',
    '## 코드 블록',
    '',
    `${CODE_FENCE}ts title="features/markdown/render-markdown.ts"`,
    'export const renderMarkdown = (markdown: string) => {',
    '    let toc: TocItem[] = []',
    '',
    '    const file = unified()',
    '        .use(remarkParse)',
    '        .use(remarkGfm)',
    '        .use(rehypeSanitize, MARKDOWN_SANITIZE_SCHEMA)',
    '        .processSync(markdown)',
    '',
    '    return { content: file.result, toc }',
    '}',
    CODE_FENCE,
    '',
    `${CODE_FENCE}tsx`,
    'export const PostProse: FC<PostProseProps> = ({ children, className }) => (',
    "    <div data-slot='post-prose' className={cn('sp-prose min-w-0 max-w-4xl', className)}>",
    '        {children}',
    '    </div>',
    ')',
    CODE_FENCE,
    '',
    '긴 줄은 접지 않고 코드 블록 안에서만 가로로 스크롤된다.',
    '',
    `${CODE_FENCE}bash`,
    '# 380px 다크 테마로 본문 견본을 찍는다',
    "bun run shot --url '/mockup/prose' --width 380 --height 900 --theme dark --out screenshots/prose/prose-380-dark.png --full --click 'a[href^=\"#user-content\"]'",
    CODE_FENCE,
    '',
    `${CODE_FENCE}json`,
    '{',
    '    "postId": 41,',
    '    "readingMinutes": 7,',
    '    "isNotice": false,',
    '    "tags": [{ "tagId": 3, "tag": "app-router" }]',
    '}',
    CODE_FENCE,
    '',
    CODE_FENCE,
    '언어를 적지 않은 코드 블록은 TEXT 로 표시하고 색을 입히지 않는다.',
    CODE_FENCE,
    '',
    '## 이미지',
    '',
    '제목 문자열을 적은 이미지는 아래에 캡션이 붙는다.',
    '',
    '![빌드 라우트 표의 변경 전후 비교](/fixtures/post/build-output-diff.svg "빌드 출력에서 글 상세 라우트가 정적에서 동적으로 바뀐 전후")',
    '',
    '캡션이 없는 이미지는 틀만 있다.',
    '',
    '![쿠키를 읽을 때와 옮긴 뒤의 요청 경로 비교](/fixtures/post/cookies-isr-lanes.svg)',
    '',
    "alt 의 `{width:N height:N class:'...'}` 는 크기와 허용된 클래스로 읽고 alt 에서 지운다. 허용 목록 밖의 `rounded-xl` 은 버려진다.",
    '',
    '![헤어라인 격자의 선 소유자 표시 {width:480 class:\'w-fit mx-auto rounded-xl\'}](/fixtures/gallery/hairline-grid.svg "폭 480px, 틀을 내용 폭에 맞춘 이미지")',
    '',
    '## 구분선과 각주',
    '',
    '구분선은 같은 섹션 안에서 흐름이 바뀌는 곳에 쓴다.',
    '',
    '---',
    '',
    '각주 참조[^pipeline]를 누르면 문서 끝의 각주로, 각주 끝의 화살표를 누르면 다시 참조 위치로 돌아온다[^sanitize].',
    '',
    '[^pipeline]: 파이프라인은 remark 4단계와 rehype 9단계에 이번에 더한 단계로 이루어진다.',
    '[^sanitize]: sanitize 는 사용자 콘텐츠의 id 에 `user-content-` 접두를 붙인다. 각주 링크는 이 접두에 맞춰 다시 쓴다.',
].join('\n')

const SAMPLE_POST = {
    postId: 41,
    categoryId: 2,
    categoryName: 'Next.js',
    title: '마크다운 본문을 Sharpening 타이포로 옮기기',
    description: SAMPLE_MARKDOWN,
    excerpt:
        '파이프라인의 remark · rehype 단계와 sanitize 스키마는 그대로 두고, 헤딩 단계와 코드 블록 · 표 · 이미지의 모양만 Sharpening 본문 규칙에 맞췄다.',
    readingMinutes: 7,
    commentCount: 3,
    createdAt: '2026-11-18T03:12:00.000Z',
    updatedAt: '2026-12-01T09:40:00.000Z',
    views: 0,
    isPublished: true,
    isHide: false,
    isNotice: false,
    isComment: true,
    tags: [
        { tagId: 3, tag: 'app-router' },
        { tagId: 7, tag: 'markdown' },
        { tagId: 12, tag: 'design-system' },
        { tagId: 15, tag: 'a11y' },
    ],
} satisfies PostDetail

const ADMIN_VARIANT_POST = {
    ...SAMPLE_POST,
    categoryName: '회고',
    title: '댓글 정책 안내',
    excerpt: undefined,
    commentCount: 0,
    updatedAt: SAMPLE_POST.createdAt,
    isNotice: true,
    isPublished: false,
    isHide: true,
    tags: [{ tagId: 21, tag: 'notice' }],
}

const PREVIEW_VARIANT_POST = {
    ...SAMPLE_POST,
    categoryName: null,
    title: '',
    excerpt: undefined,
    readingMinutes: undefined,
    commentCount: undefined,
    isPublished: false,
}

const PIPELINE_STEPS = [
    { name: 'remark-parse', role: '마크다운 읽기' },
    { name: 'remark-gfm', role: '표 · 체크리스트 · 각주' },
    { name: 'remark-breaks', role: '단일 개행을 br 로' },
    { name: 'remark-rehype', role: '원시 HTML 버림' },
    { name: 'rehype-slug', role: '헤딩 id' },
    { name: 'rehype-external-links', role: '외부 링크 새 탭' },
    { name: 'process-images', role: 'alt 크기 문법 · 클래스 허용 목록' },
    { name: 'rehype-sanitize', role: '허용 목록 밖 제거' },
    { name: 'resolve-hash-links', role: '해시 링크를 id 접두에 맞춤', isNew: true },
    { name: 'demote-headings', role: '헤딩 한 단계 내림', isNew: true },
    { name: 'rehype-autolink-headings', role: '헤딩 끝 앵커' },
    { name: 'collect-toc', role: '목차 수집' },
    { name: 'wrap-tables', role: '표 가로 스크롤 래퍼' },
    { name: 'unwrap-images', role: '이미지만 든 문단을 그림으로', isNew: true },
    { name: 'rehype-react', role: 'pre 를 CodeBlock 으로' },
]

const SECTION_BAR_CLASS_NAME = 'flex h-9 items-center gap-2.5 border-b border-border px-3.5'
const VARIANT_LABEL_CLASS_NAME = 'bg-card px-3.5 py-2.5 text-2xs text-muted-foreground xl:col-span-12'
const HEAD_SPAN_CLASS_NAME = 'xl:col-span-8 4xl:col-span-6 5xl:col-span-4'
const FACTS_SPAN_CLASS_NAME = 'xl:col-span-4 4xl:col-span-6 5xl:col-span-8'
const BODY_SPAN_CLASS_NAME = 'xl:col-span-8 4xl:col-span-6 5xl:col-span-4'

const ProseSamplePage = () => {
    const { content, toc } = renderMarkdown(SAMPLE_POST.description)

    return (
        <main className='flex flex-1 flex-col'>
            <div className='flex h-sub-bar items-stretch justify-between border-b border-border bg-card'>
                <div className='flex w-36 shrink-0 items-center border-e border-border px-3.5 md:w-rail'>
                    <Typography variant='eyebrow' className='font-mono'>
                        PROSE
                    </Typography>
                </div>
                <div className='flex min-w-0 flex-1 items-center gap-3 px-3.5'>
                    <p className='truncate text-xs font-semibold'>본문 타이포 견본</p>
                    <span className='hidden shrink-0 text-2xs text-muted-foreground sm:inline'>
                        헤딩 <span className='font-mono tabular-nums'>{toc.length}</span>
                    </span>
                </div>
                <Button asChild variant='ghost' size='bar-sm' className='border-s border-border'>
                    <Link href='/mockup'>시안 목차</Link>
                </Button>
            </div>
            <div className='flex flex-1 items-stretch'>
                <div className='grid min-w-0 flex-1 gap-px bg-border xl:grid-cols-12'>
                    <PostHead post={SAMPLE_POST} hasFactsColumn className={HEAD_SPAN_CLASS_NAME} />
                    <PostHeadFacts post={SAMPLE_POST} className={cn('hidden xl:flex', FACTS_SPAN_CLASS_NAME)} />
                    <article className={cn('min-w-0 bg-card p-4 sm:p-6', BODY_SPAN_CLASS_NAME)}>
                        <PostProse>{content}</PostProse>
                        <PostTagList tags={SAMPLE_POST.tags} className='mt-10 max-w-4xl' />
                    </article>
                    <aside
                        aria-label='견본 정보'
                        className='flex min-w-0 flex-col bg-card xl:col-span-4 4xl:col-span-6 4xl:grid 4xl:grid-cols-2 4xl:gap-px 4xl:bg-border 5xl:col-span-8'>
                        <section aria-labelledby='prose-sample-toc' className='flex min-w-0 flex-col bg-card'>
                            <div className={SECTION_BAR_CLASS_NAME}>
                                <Typography variant='eyebrow' className='font-mono'>
                                    TOC
                                </Typography>
                                <h2 id='prose-sample-toc' className='text-xs font-semibold'>
                                    추출된 목차
                                </h2>
                                <span className='font-mono text-2xs text-muted-foreground tabular-nums'>{toc.length}</span>
                            </div>
                            <ol className='flex flex-col'>
                                {toc.map((item) => (
                                    <li key={item.id} className='border-b border-border last:border-b-0'>
                                        <a
                                            href={`#${item.id}`}
                                            className='flex min-w-0 items-baseline gap-2.5 px-3.5 py-2 text-xs transition-colors hover:bg-muted/60'>
                                            <span className='w-5 shrink-0 font-mono text-3xs text-muted-foreground tabular-nums'>H{item.depth}</span>
                                            <span className={cn('min-w-0 truncate', item.depth > 3 && 'text-muted-foreground')}>{item.text}</span>
                                        </a>
                                    </li>
                                ))}
                            </ol>
                        </section>
                        <section
                            aria-labelledby='prose-sample-pipeline'
                            className='flex min-w-0 flex-col border-t border-border bg-card 4xl:border-t-0'>
                            <div className={SECTION_BAR_CLASS_NAME}>
                                <Typography variant='eyebrow' className='font-mono'>
                                    PIPELINE
                                </Typography>
                                <h2 id='prose-sample-pipeline' className='text-xs font-semibold'>
                                    렌더 단계
                                </h2>
                                <span className='font-mono text-2xs text-muted-foreground tabular-nums'>{PIPELINE_STEPS.length}</span>
                            </div>
                            <ol className='flex flex-col'>
                                {PIPELINE_STEPS.map((step, index) => (
                                    <li
                                        key={step.name}
                                        className='flex min-w-0 items-baseline gap-2.5 border-b border-border px-3.5 py-2 last:border-b-0'>
                                        <span className='w-5 shrink-0 font-mono text-3xs text-muted-foreground tabular-nums'>{index + 1}</span>
                                        <span className='shrink-0 font-mono text-2xs'>{step.name}</span>
                                        <span className='min-w-0 flex-1 truncate text-2xs text-muted-foreground'>{step.role}</span>
                                        {step.isNew && <span className='shrink-0 font-mono text-3xs text-signal'>NEW</span>}
                                    </li>
                                ))}
                            </ol>
                        </section>
                    </aside>
                    <section aria-labelledby='post-head-variants' className='grid gap-px bg-border xl:col-span-12 xl:grid-cols-12'>
                        <div className={cn(SECTION_BAR_CLASS_NAME, 'border-b-0 bg-card xl:col-span-12')}>
                            <Typography variant='eyebrow' className='font-mono'>
                                VARIANTS
                            </Typography>
                            <h2 id='post-head-variants' className='text-xs font-semibold'>
                                글 머리 변형
                            </h2>
                        </div>
                        <p className={VARIANT_LABEL_CLASS_NAME}>관리자 화면 · 공지 · 초안 · 숨김 배지, 요약 없음, 댓글 0, 수정일이 작성일과 같음</p>
                        <PostHead post={ADMIN_VARIANT_POST} titleTag='h3' className={HEAD_SPAN_CLASS_NAME} />
                        <PostHeadFacts post={ADMIN_VARIANT_POST} className={FACTS_SPAN_CLASS_NAME} />
                        <p className={VARIANT_LABEL_CLASS_NAME}>에디터 미리보기 · 제목과 카테고리 비어 있음, 링크 없음</p>
                        <PostHead post={PREVIEW_VARIANT_POST} titleTag='h3' isPreview className={HEAD_SPAN_CLASS_NAME} />
                        <PostHeadFacts post={PREVIEW_VARIANT_POST} isPreview className={FACTS_SPAN_CLASS_NAME} />
                    </section>
                </div>
                <div aria-hidden='true' data-slot='scrollbar-toc-rail' className='hidden w-10 shrink-0 border-s border-border bg-sidebar lg:block' />
            </div>
            <ScrollbarToc />
            <GoToTopRail />
        </main>
    )
}

export default ProseSamplePage
