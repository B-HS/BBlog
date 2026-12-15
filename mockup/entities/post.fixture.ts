import { CATEGORY_FIXTURES, CATEGORY_ID } from '@entities/category.fixture'
import { POST_BODY_BY_ID } from '@entities/post-body.fixture'
import { DRAFT_POST_IDS, HIDDEN_POST_IDS, NOTICE_POST_IDS, SPECIAL_POST_ID } from '@entities/post-special.constant'
import type { PostRecord } from '@entities/post.type'
import { TAG_FIXTURES, type TagName } from '@entities/tag.fixture'

type PostSeed = {
    postId: number
    categoryId: number
    title: string
    createdAt: string
    updatedAt?: string
    tags: readonly TagName[]
}

const POST_SEEDS: readonly PostSeed[] = [
    {
        postId: 1,
        categoryId: CATEGORY_ID.RETROSPECTIVE,
        title: '블로그를 시작하며: 잡식성 개발자의 기록 공간',
        createdAt: '2023-05-07T03:20:00.000Z',
        tags: ['retrospective'],
    },
    {
        postId: 2,
        categoryId: CATEGORY_ID.REACT,
        title: 'React 18 자동 배칭이 렌더 횟수를 줄이는 방식',
        createdAt: '2023-05-28T08:05:00.000Z',
        tags: ['performance'],
    },
    {
        postId: 3,
        categoryId: CATEGORY_ID.NEXTJS,
        title: 'Next.js 13 app 디렉터리로 옮기며 마주친 것들',
        createdAt: '2023-06-18T02:40:00.000Z',
        updatedAt: '2023-07-02T06:10:00.000Z',
        tags: ['app-router', 'rsc'],
    },
    {
        postId: 4,
        categoryId: CATEGORY_ID.TYPESCRIPT,
        title: '제네릭 제약으로 API 응답 타입 좁히기',
        createdAt: '2023-07-09T11:15:00.000Z',
        tags: ['generics'],
    },
    {
        postId: 5,
        categoryId: CATEGORY_ID.STYLE,
        title: 'Tailwind 로 디자인 토큰 구조 잡기',
        createdAt: '2023-07-30T05:30:00.000Z',
        tags: ['tailwind', 'design-system'],
    },
    {
        postId: 6,
        categoryId: CATEGORY_ID.TYPESCRIPT,
        title: 'Zod 스키마 하나로 폼 검증과 타입 만들기',
        createdAt: '2023-08-20T09:45:00.000Z',
        tags: ['zod'],
    },
    {
        postId: 7,
        categoryId: CATEGORY_ID.NEXTJS,
        title: '서버 컴포넌트에서 데이터를 가져오는 세 가지 방법',
        createdAt: '2023-09-10T04:25:00.000Z',
        tags: ['rsc', 'cache'],
    },
    {
        postId: 8,
        categoryId: CATEGORY_ID.INFRA,
        title: 'Vercel 환경 변수를 프리뷰와 프로덕션으로 나누기',
        createdAt: '2023-10-01T07:50:00.000Z',
        tags: ['vercel'],
    },
    { postId: 9, categoryId: CATEGORY_ID.BACKEND, title: 'Hono 로 작은 API 서버 만들기', createdAt: '2023-10-22T10:10:00.000Z', tags: ['hono'] },
    {
        postId: 10,
        categoryId: CATEGORY_ID.REACT,
        title: 'TanStack Query v5 로 옮기며 바뀐 것들',
        createdAt: '2023-11-12T03:05:00.000Z',
        tags: ['react-query'],
    },
    {
        postId: 11,
        categoryId: CATEGORY_ID.REACT,
        title: 'contentEditable 마크다운 에디터에서 한글 IME 다루기',
        createdAt: '2023-11-26T12:35:00.000Z',
        tags: ['ime', 'markdown'],
    },
    {
        postId: 12,
        categoryId: CATEGORY_ID.RETROSPECTIVE,
        title: '로그인 방식 안내(GitHub 전용)',
        createdAt: '2023-12-10T01:00:00.000Z',
        tags: ['better-auth'],
    },
    {
        postId: 13,
        categoryId: CATEGORY_ID.BACKEND,
        title: 'Drizzle ORM 으로 MySQL 스키마 관리하기',
        createdAt: '2024-01-14T06:20:00.000Z',
        tags: ['drizzle'],
    },
    {
        postId: 14,
        categoryId: CATEGORY_ID.NEXTJS,
        title: 'ISR 과 revalidatePath 로 글 목록 갱신하기',
        createdAt: '2024-02-04T05:45:00.000Z',
        updatedAt: '2024-06-02T09:30:00.000Z',
        tags: ['cache', 'vercel'],
    },
    {
        postId: 15,
        categoryId: CATEGORY_ID.REACT,
        title: '서버 컴포넌트 직렬화 경계에서 막힌 props',
        createdAt: '2024-02-25T08:40:00.000Z',
        tags: ['rsc'],
    },
    {
        postId: 16,
        categoryId: CATEGORY_ID.STYLE,
        title: '키보드만으로 블로그 읽기: 포커스 링과 건너뛰기 링크',
        createdAt: '2024-03-17T02:15:00.000Z',
        tags: ['a11y'],
    },
    { postId: 17, categoryId: CATEGORY_ID.INFRA, title: 'bun 으로 패키지 매니저를 바꾼 뒤', createdAt: '2024-04-07T10:55:00.000Z', tags: ['bun'] },
    {
        postId: 18,
        categoryId: CATEGORY_ID.TYPESCRIPT,
        title: 'satisfies 와 as const 로 상수 표 만들기',
        createdAt: '2024-04-28T04:05:00.000Z',
        tags: ['generics'],
    },
    {
        postId: 19,
        categoryId: CATEGORY_ID.INFRA,
        title: 'Playwright 로 스크린샷 비교 자동화하기',
        createdAt: '2024-05-19T07:30:00.000Z',
        tags: ['testing', 'playwright'],
    },
    {
        postId: 20,
        categoryId: CATEGORY_ID.REACT,
        title: '날짜 렌더링에서 만난 hydration mismatch',
        createdAt: '2024-06-09T03:50:00.000Z',
        tags: ['hydration'],
    },
    {
        postId: 21,
        categoryId: CATEGORY_ID.BACKEND,
        title: 'R2 와 sharp 로 이미지 업로드 3단계 만들기',
        createdAt: '2024-06-30T09:00:00.000Z',
        tags: ['r2'],
    },
    {
        postId: 22,
        categoryId: CATEGORY_ID.STYLE,
        title: '1px 헤어라인 격자에서 이중 선 없애기',
        createdAt: '2024-07-21T06:45:00.000Z',
        tags: ['css-grid'],
    },
    {
        postId: 23,
        categoryId: CATEGORY_ID.INFRA,
        title: 'Vitest 로 서버 함수 단위 테스트 쓰기',
        createdAt: '2024-08-11T11:25:00.000Z',
        tags: ['testing'],
    },
    {
        postId: 24,
        categoryId: CATEGORY_ID.REACT,
        title: 'TanStack Query queryOptions 팩토리로 키 관리하기',
        createdAt: '2024-09-01T05:10:00.000Z',
        tags: ['react-query', 'generics'],
    },
    {
        postId: 25,
        categoryId: CATEGORY_ID.BACKEND,
        title: 'Hono + Drizzle 로 블로그 API 계층 나누기',
        createdAt: '2024-09-22T08:20:00.000Z',
        tags: ['hono', 'drizzle'],
    },
    {
        postId: 26,
        categoryId: CATEGORY_ID.REACT,
        title: 'Suspense 와 use 로 비동기 UI 나누기',
        createdAt: '2024-10-13T02:35:00.000Z',
        tags: ['rsc', 'performance'],
    },
    {
        postId: 27,
        categoryId: CATEGORY_ID.NEXTJS,
        title: 'Next.js 15 에서 fetch 캐시 기본값이 바뀐 이유',
        createdAt: '2024-11-03T07:05:00.000Z',
        tags: ['cache', 'app-router'],
    },
    {
        postId: 28,
        categoryId: CATEGORY_ID.INFRA,
        title: '마크다운 파이프라인을 unified 로 조립하기',
        createdAt: '2024-12-01T04:40:00.000Z',
        tags: ['markdown'],
    },
    {
        postId: 29,
        categoryId: CATEGORY_ID.STYLE,
        title: 'Radix 위에 만든 컴포넌트의 접근성 점검',
        createdAt: '2025-01-19T10:30:00.000Z',
        tags: ['a11y', 'design-system'],
    },
    {
        postId: 30,
        categoryId: CATEGORY_ID.STYLE,
        title: 'Tailwind v4 로 옮기며 설정 파일이 사라진 자리',
        createdAt: '2025-03-09T06:00:00.000Z',
        tags: ['tailwind'],
    },
    {
        postId: 31,
        categoryId: CATEGORY_ID.BACKEND,
        title: 'better-auth 세션 쿠키를 서브도메인끼리 나누기',
        createdAt: '2025-04-27T03:15:00.000Z',
        tags: ['better-auth'],
    },
    {
        postId: 32,
        categoryId: CATEGORY_ID.TYPESCRIPT,
        title: '타입 가드 대신 Zod parse 로 외부 경계 좁히기',
        createdAt: '2025-06-15T08:50:00.000Z',
        tags: ['zod', 'generics'],
    },
    {
        postId: 33,
        categoryId: CATEGORY_ID.NEXTJS,
        title: 'next/image 의 sizes 를 제대로 쓰면 달라지는 것',
        createdAt: '2025-08-03T05:25:00.000Z',
        tags: ['performance'],
    },
    {
        postId: 34,
        categoryId: CATEGORY_ID.REACT,
        title: 'React Compiler 를 켜고 useMemo 를 지운 뒤',
        createdAt: '2025-11-09T07:40:00.000Z',
        tags: ['react-compiler', 'performance'],
    },
    { postId: 35, categoryId: CATEGORY_ID.RETROSPECTIVE, title: '댓글 정책 안내', createdAt: '2026-01-25T02:00:00.000Z', tags: [] },
    { postId: 36, categoryId: CATEGORY_ID.NEXTJS, title: 'Server Action 은 공개 엔드포인트다', createdAt: '2026-03-08T11:10:00.000Z', tags: ['rsc'] },
    {
        postId: 37,
        categoryId: CATEGORY_ID.STYLE,
        title: '스크롤바 위에 목차를 얹는 scrollbar-toc 만들기',
        createdAt: '2026-05-17T06:35:00.000Z',
        tags: ['design-system', 'a11y'],
    },
    {
        postId: 38,
        categoryId: CATEGORY_ID.BACKEND,
        title: '스팸 댓글을 겪고 정한 몇 가지 원칙',
        createdAt: '2026-07-12T09:15:00.000Z',
        tags: ['better-auth'],
    },
    {
        postId: 39,
        categoryId: CATEGORY_ID.INFRA,
        title: 'bun.lock lockfileVersion 2 를 Vercel 이 읽지 못할 때',
        createdAt: '2026-09-13T04:20:00.000Z',
        tags: ['bun', 'vercel'],
    },
    {
        postId: 40,
        categoryId: CATEGORY_ID.RETROSPECTIVE,
        title: '블로그를 새 디자인으로 옮겼습니다',
        createdAt: '2026-11-02T01:30:00.000Z',
        tags: ['design-system', 'retrospective'],
    },
    {
        postId: 41,
        categoryId: CATEGORY_ID.NEXTJS,
        title: 'Next.js 16 에서 cookies() 를 부르는 fetch 와 ISR',
        createdAt: '2026-11-18T05:00:00.000Z',
        updatedAt: '2026-12-01T05:10:00.000Z',
        tags: ['cache', 'app-router', 'vercel'],
    },
    {
        postId: 42,
        categoryId: CATEGORY_ID.STYLE,
        title: '헤어라인 격자 디자인 시스템을 블로그에 적용하며 배운 것',
        createdAt: '2026-12-12T08:45:00.000Z',
        tags: ['design-system', 'css-grid', 'retrospective'],
    },
    {
        postId: 43,
        categoryId: CATEGORY_ID.NEXTJS,
        title: 'Server Actions 로 댓글 폼 옮기기 (작성 중)',
        createdAt: '2026-12-13T03:00:00.000Z',
        tags: ['rsc'],
    },
    {
        postId: 44,
        categoryId: CATEGORY_ID.NEXTJS,
        title: 'middleware.ts 에서 proxy.ts 로 옮기는 순서',
        createdAt: '2026-12-14T02:30:00.000Z',
        tags: ['app-router'],
    },
    {
        postId: 45,
        categoryId: CATEGORY_ID.BACKEND,
        title: '메시지 프로필 엔드포인트의 이메일 노출 정리',
        createdAt: '2026-10-05T06:00:00.000Z',
        tags: ['better-auth'],
    },
]

const getCategoryName = (categoryId: number) => CATEGORY_FIXTURES.find((item) => item.categoryId === categoryId)?.category ?? null

const getTagRef = (name: TagName) => {
    const found = TAG_FIXTURES.find((item) => item.tag === name)
    if (!found) throw new Error(`Unknown fixture tag: ${name}`)

    return { tagId: found.tagId, tag: found.tag }
}

const createPostRecord = (seed: PostSeed): PostRecord => {
    const description = POST_BODY_BY_ID[seed.postId]
    if (!description) throw new Error(`Missing fixture body: ${seed.postId}`)

    return {
        postId: seed.postId,
        categoryId: seed.categoryId,
        categoryName: getCategoryName(seed.categoryId),
        title: seed.title,
        description,
        createdAt: seed.createdAt,
        updatedAt: seed.updatedAt ?? seed.createdAt,
        views: 80 + ((seed.postId * 137) % 1900),
        isPublished: !DRAFT_POST_IDS.some((id) => id === seed.postId),
        isHide: HIDDEN_POST_IDS.some((id) => id === seed.postId),
        isNotice: NOTICE_POST_IDS.some((id) => id === seed.postId),
        isComment: seed.postId !== SPECIAL_POST_ID.COMMENT_CLOSED,
        tags: seed.tags.map(getTagRef),
    }
}

export const POST_FIXTURES: readonly PostRecord[] = POST_SEEDS.map(createPostRecord)
