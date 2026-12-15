import { createCodeBlock, createPostBody } from '@entities/post-body.util'

export const GENERAL_POST_BODIES: Record<number, string> = {
    2: createPostBody(
        'React 18 은 이벤트 핸들러 밖에서 일어난 상태 갱신도 한 번의 렌더로 묶는다. Promise 콜백이나 setTimeout 안에서 setState 를 여러 번 불러도 화면은 한 번만 다시 그려진다. 17 까지는 React 이벤트 핸들러 안에서만 배칭이 일어났기 때문에, 이 차이가 실제로 렌더 횟수를 얼마나 바꾸는지 직접 세어 봤다.',
        '## 17 까지는 이벤트 핸들러 안에서만 묶였다',
        'React 17 에서는 fetch 의 then 안에서 setState 를 두 번 부르면 렌더가 두 번 일어났다. React 18 에서 `createRoot` 로 앱을 마운트하면 갱신이 일어난 위치와 상관없이 같은 틱 안의 갱신은 하나로 묶인다. 기존 `ReactDOM.render` 를 그대로 쓰고 있으면 이전 동작이 유지되므로, 마운트 코드부터 확인해야 한다.',
        '## 렌더 횟수 세어 보기',
        createCodeBlock(
            'tsx',
            `const Counter = () => {
    const [count, setCount] = useState(0)
    const [flag, setFlag] = useState(false)

    console.log('render')

    const handleClick = () => {
        setTimeout(() => {
            setCount((prev) => prev + 1)
            setFlag((prev) => !prev)
        }, 0)
    }

    return <button onClick={handleClick}>{count}</button>
}`,
        ),
        '클릭 한 번에 로그가 한 줄만 찍힌다. 17 에서는 두 줄이었다. 배칭을 일부러 끊어야 하는 드문 경우에는 `react-dom` 의 `flushSync` 로 갱신을 즉시 반영할 수 있다.',
    ),
    3: createPostBody(
        'Next.js 13 의 app 디렉터리로 블로그를 옮기면서 가장 먼저 부딪힌 것은 모든 컴포넌트가 기본적으로 서버 컴포넌트라는 점이었다. useState 를 쓰는 파일에 use client 를 붙이는 일부터 레이아웃이 다시 렌더되지 않는 동작까지, 페이지 라우터와 다르게 움직인 부분을 순서대로 적어 둔다.',
        '## 서버 컴포넌트가 기본값이다',
        '훅이나 브라우저 이벤트가 필요한 파일에만 `use client` 를 붙인다. 처음에는 페이지 전체에 붙이고 싶어지지만, 경계를 위로 올릴수록 번들에 들어가는 코드가 늘어난다. 클릭이나 입력을 다루는 리프 컴포넌트만 따로 빼서 경계를 가장 아래에 두는 쪽이 낫다.',
        '## 레이아웃은 이동해도 다시 렌더되지 않는다',
        'layout 은 같은 레이아웃 안에서 이동할 때 상태를 유지하고 다시 렌더되지 않는다. 그래서 현재 경로를 보고 활성 메뉴를 표시하려면 서버 컴포넌트가 아니라 클라이언트 컴포넌트에서 `usePathname` 을 읽어야 한다.',
        createCodeBlock(
            'tsx',
            `'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export const NavLink = ({ href, label }: { href: string; label: string }) => {
    const pathname = usePathname()
    const isActive = pathname === href

    return (
        <Link href={href} aria-current={isActive ? 'page' : undefined}>
            {label}
        </Link>
    )
}`,
        ),
    ),
    4: createPostBody(
        'API 응답 타입을 매번 손으로 적다 보면 성공 응답과 실패 응답을 구분하는 코드가 곳곳에 퍼진다. 판별 유니온과 제네릭 제약을 함께 쓰면 success 필드 하나로 data 와 error 의 타입이 자동으로 좁혀지고, 호출하는 쪽에서는 분기 하나만 쓰면 된다.',
        '## 판별 유니온으로 응답 모양을 고정한다',
        createCodeBlock(
            'ts',
            `type ApiError = { code: string; message: string }

type ApiResponse<T> = { success: true; data: T } | { success: false; error: ApiError }

const unwrap = <T>(response: ApiResponse<T>) => {
    if (!response.success) throw new Error(response.error.message)

    return response.data
}`,
        ),
        '`success` 가 리터럴 타입이라 `if` 안에서 `response.error` 가 보이고, 그 뒤에서는 `response.data` 가 `T` 로 확정된다.',
        '## extends 로 허용 범위를 좁힌다',
        '제네릭에 아무 제약이 없으면 함수 안에서 속성에 접근할 수 없다. `K extends keyof T` 처럼 키를 다른 타입 매개변수에 묶어 두면 존재하지 않는 키를 넘기는 실수를 컴파일 단계에서 막을 수 있다.',
        createCodeBlock(
            'ts',
            `const pick = <T extends object, K extends keyof T>(source: T, keys: readonly K[]): Pick<T, K> =>\n    Object.fromEntries(keys.map((key) => [key, source[key]])) as Pick<T, K>`,
        ),
    ),
    5: createPostBody(
        'Tailwind 를 쓰면 색과 간격을 클래스에 바로 적게 되는데, 프로젝트가 커질수록 같은 값이 여기저기 복제된다. 색을 CSS 변수로 한 겹 감싸고 컴포넌트에는 의미 이름만 쓰도록 바꾸자 테마 전환과 색 조정이 한 곳에서 끝났다. 그 구조를 정리한다.',
        '## 색을 변수로 한 겹 감싼다',
        '원본 색은 `--color-*` 변수에 두고, `surface` · `muted` · `accent` 처럼 역할을 나타내는 이름을 Tailwind 설정에 연결한다. 컴포넌트는 `bg-surface` 만 알면 되고, 다크 모드에서는 변수 값만 바뀐다.',
        createCodeBlock(
            'css',
            `:root {
    --surface: 0 0% 100%;
    --muted: 220 14% 96%;
}

.dark {
    --surface: 224 20% 8%;
    --muted: 224 16% 14%;
}`,
        ),
        '## 컴포넌트에는 의미 이름만 쓴다',
        '`bg-slate-900` 대신 `bg-surface` 를 쓰면 색 이름을 바꿔도 컴포넌트를 건드릴 일이 없다. 토큰이 열 개를 넘기 전에 이름 규칙부터 정해 두는 것이 중요하다. 역할이 겹치면 이름도 겹치고, 나중에 합치는 비용이 훨씬 크다.',
    ),
    6: createPostBody(
        '폼 검증 규칙과 폼 값의 타입을 따로 적으면 둘이 어긋나는 순간이 반드시 온다. Zod 스키마를 한 번만 정의하고 타입은 `z.infer` 로 꺼내 쓰면 검증과 타입이 항상 같은 출처를 가진다. react-hook-form 과 연결하는 방법까지 정리한다.',
        '## 스키마가 타입의 출처가 된다',
        createCodeBlock(
            'ts',
            `import { z } from 'zod'

export const postFormSchema = z.object({
    title: z.string().min(1, '제목을 입력하세요').max(255),
    description: z.string().min(1, '본문을 입력하세요'),
    categoryId: z.number().int().positive(),
})

export type PostFormValues = z.infer<typeof postFormSchema>`,
        ),
        '## react-hook-form 과 연결하기',
        '`@hookform/resolvers` 의 `zodResolver` 에 스키마를 넘기면 제출 시점에 검증이 돌고, 실패한 필드의 메시지가 `formState.errors` 로 들어온다. 서버에서도 같은 스키마로 한 번 더 파싱하면 클라이언트 검증을 우회한 요청도 같은 규칙으로 걸러진다.',
    ),
    7: createPostBody(
        'App Router 에서 서버 컴포넌트가 데이터를 가져오는 방법은 크게 세 가지다. 서버 컴포넌트에서 직접 fetch 하기, 라우트 핸들러를 거치기, 클라이언트에서 TanStack Query 로 부르기. 어떤 상황에 무엇을 고르는지, 캐시와 revalidate 설정이 각각 어떻게 달라지는지 정리했다.',
        '## 서버 컴포넌트에서 직접 fetch',
        '가장 단순하고 기본으로 고를 방법이다. 컴포넌트가 `async` 함수가 되고, 응답은 HTML 로 렌더되어 내려간다. `fetch(url, { next: { revalidate: 60 } })` 처럼 재검증 주기를 옵션으로 줄 수 있어서 목록 같은 읽기 위주 화면에 잘 맞는다.',
        '## 라우트 핸들러를 거치기',
        '같은 데이터를 외부 클라이언트도 써야 하거나 비밀 키를 숨겨야 할 때 라우트 핸들러를 둔다. 서버 컴포넌트에서 자기 서버의 라우트 핸들러를 다시 fetch 하는 구성은 불필요한 한 번의 왕복이라, 공통 로직은 함수로 빼서 양쪽에서 직접 부르는 편이 낫다.',
        '## 클라이언트에서 TanStack Query 로',
        '사용자 입력에 따라 계속 바뀌는 데이터나 쿠키가 필요한 데이터는 클라이언트에서 부른다. 이 경우 서버 렌더 결과에는 로딩 상태만 들어가므로, 검색 엔진에 보여야 하는 내용은 서버 쪽에 두어야 한다.',
    ),
    8: createPostBody(
        'Vercel 은 환경 변수를 Production, Preview, Development 세 범위로 나누어 저장한다. 프리뷰 배포가 프로덕션 데이터베이스를 건드리는 사고를 막으려면 범위별로 값을 다르게 두어야 하고, 클라이언트에 노출되는 변수는 따로 구분해서 관리해야 한다. 내가 쓰는 규칙을 정리한다.',
        '## 범위마다 값을 다르게 둔다',
        '데이터베이스 주소와 외부 서비스 키는 Production 과 Preview 에 서로 다른 값을 넣는다. `vercel env pull` 로 Development 값을 받아 로컬 `.env` 파일로 만들 수 있고, 이 파일은 저장소에 올리지 않는다.',
        '## NEXT_PUBLIC_ 접두사의 의미',
        '`NEXT_PUBLIC_` 으로 시작하는 변수는 빌드 시점에 번들 안에 값이 그대로 박힌다. 배포 뒤에 대시보드에서 값을 바꿔도 다시 빌드하기 전에는 반영되지 않는다. 비밀 값에는 절대 이 접두사를 붙이지 않는다.',
    ),
    9: createPostBody(
        'Hono 는 Web 표준 Request 와 Response 위에서 동작하는 작은 웹 프레임워크라서 Bun, Node.js, Cloudflare Workers 어디서나 같은 코드로 돌아간다. 블로그 API 하나를 처음부터 만들어 보며 라우트 분리와 검증 미들웨어까지 써 본 과정을 적는다.',
        '## 라우트는 파일마다 나눈다',
        createCodeBlock(
            'ts',
            `import { Hono } from 'hono'

const posts = new Hono()

posts.get('/', (c) => c.json({ success: true, data: [] }))
posts.get('/:id', (c) => c.json({ success: true, data: { id: c.req.param('id') } }))

export const app = new Hono().route('/api/posts', posts)`,
        ),
        '`route` 로 하위 앱을 경로에 붙이면 파일 하나가 도메인 하나가 된다. 도메인이 늘어도 진입 파일은 `route` 호출만 늘어난다.',
        '## 검증은 미들웨어로',
        '요청 본문과 쿼리는 핸들러 안에서 직접 파싱하지 않고 `zValidator` 같은 검증 미들웨어에 맡긴다. 검증을 통과한 값만 `c.req.valid()` 로 꺼내 쓰게 되어 핸들러가 짧아진다.',
    ),
    10: createPostBody(
        'TanStack Query 를 v4 에서 v5 로 올리면서 호출 시그니처와 상태 이름이 여러 군데 바뀌었다. 단순 치환으로 끝나는 변경이 대부분이지만, 로딩 상태의 의미와 콜백 제거는 화면 동작에 영향을 주므로 따로 확인해야 한다. 옮기며 손댄 항목을 순서대로 적는다.',
        '## 오브젝트 시그니처만 남았다',
        '`useQuery(key, fn)` 형태는 사라지고 `useQuery({ queryKey, queryFn })` 만 쓸 수 있다. `cacheTime` 은 `gcTime` 으로 이름이 바뀌었고, `keepPreviousData` 옵션은 `placeholderData: keepPreviousData` 로 대체되었다.',
        '## 로딩 상태의 이름',
        '쿼리 상태 `loading` 이 `pending` 으로 바뀌고 `isLoading` 은 `isFetching && isPending` 의 의미가 되었다. 캐시가 비어 있는 첫 요청만 로딩으로 보여 주던 코드는 `isPending` 으로 바꿔야 한다.',
        '## 콜백은 지웠다',
        '`useQuery` 의 `onSuccess` · `onError` · `onSettled` 는 제거되었다. 데이터가 바뀌었을 때 부수 효과가 필요하면 `useEffect` 가 아니라 `queryFn` 안이나 뮤테이션 쪽으로 옮기는 것이 안전하다.',
    ),
    11: createPostBody(
        'contentEditable 로 마크다운 에디터를 만들 때 가장 오래 붙잡은 문제는 한글 IME 였다. 조합 중인 글자가 있는 상태에서 Enter 나 단축키를 처리하면 마지막 글자가 두 번 들어가거나 히스토리가 어긋난다. 조합 상태를 어디서 확인하고 무엇을 미뤄야 하는지 정리한다.',
        '## 조합 중에는 키 처리를 건너뛴다',
        'keydown 이벤트의 `isComposing` 이 true 이면 아직 글자가 확정되지 않은 상태다. 이때 Enter 로 줄을 나누거나 Tab 으로 들여쓰기를 하면 조합 중이던 글자가 앞줄에 한 번 더 남는다. 조합 중에는 모든 서식 단축키와 줄 처리를 무시한다.',
        createCodeBlock(
            'ts',
            `const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.nativeEvent.isComposing) return

    if (event.key === 'Enter') insertLineBreak()
}`,
        ),
        '## 히스토리는 조합이 끝난 뒤에 저장한다',
        '실행 취소 스택에 스냅샷을 쌓는 시점도 `compositionend` 이후여야 한다. 조합 중간 상태를 모두 저장하면 한 글자를 쓰는 데 스냅샷이 서너 개 생기고, 실행 취소를 한 번 눌렀을 때 자모만 사라지는 이상한 동작이 나온다.',
    ),
    12: createPostBody(
        '이 블로그의 댓글은 GitHub 계정으로 로그인한 사람만 쓸 수 있습니다. 별도의 회원가입 없이 GitHub 인증만 거치면 되고, 댓글에는 이름과 프로필 이미지만 표시됩니다. 로그인 방식을 하나로 정한 이유와 가져오는 정보를 안내합니다.',
        '## 가져오는 정보',
        '로그인할 때 GitHub 에서 이름, 프로필 이미지, 이메일 주소를 받습니다. 이메일은 계정을 구분하는 용도로만 저장하며 댓글 응답이나 화면에는 나타나지 않습니다.',
        '## 로그인 방법',
        '헤더의 로그인 버튼이나 댓글 입력란 위의 안내에서 GitHub 로 계속하기를 누르면 됩니다. 로그아웃은 로그인한 뒤 헤더의 프로필 메뉴에서 할 수 있습니다. Google 같은 다른 로그인 방식은 지원하지 않습니다.',
    ),
    13: createPostBody(
        'Drizzle ORM 은 스키마를 TypeScript 로 적고 그 정의에서 쿼리 타입을 꺼내 쓰는 방식이라, SQL 을 직접 쓰는 감각을 크게 잃지 않으면서 타입 안전성을 얻을 수 있다. MySQL 블로그 스키마를 옮기며 알게 된 테이블 정의 방식과 마이그레이션 흐름을 적는다.',
        '## 스키마는 코드가 원본이다',
        createCodeBlock(
            'ts',
            `import { boolean, datetime, int, mysqlTable, varchar } from 'drizzle-orm/mysql-core'

export const posts = mysqlTable('posts', {
    postId: int('post_id').primaryKey().autoincrement(),
    title: varchar('title', { length: 255 }).notNull(),
    isPublished: boolean('is_published').notNull().default(false),
    createdAt: datetime('created_at').notNull(),
})

export type Post = typeof posts.$inferSelect`,
        ),
        '`$inferSelect` 와 `$inferInsert` 로 읽기와 쓰기 타입을 스키마에서 바로 얻는다. 같은 모양의 인터페이스를 손으로 또 적지 않아도 된다.',
        '## 개발에서는 push, 운영에서는 migrate',
        '`drizzle-kit push` 는 스키마와 데이터베이스의 차이를 바로 적용해서 개발 중에 빠르다. 운영 데이터베이스에는 `generate` 로 마이그레이션 파일을 만들어 검토한 뒤 적용한다. 추가형 변경인지 먼저 확인하는 습관이 사고를 줄인다.',
    ),
    14: createPostBody(
        'App Router 의 ISR 로 글 상세를 오래 캐시해 두면 새 글을 올려도 목록이 바뀌지 않는 문제가 생긴다. 시간 기반 revalidate 대신 글을 저장할 때 revalidatePath 로 해당 경로만 즉시 무효화하도록 바꾼 과정과, 무엇을 같이 무효화해야 하는지 정리한다.',
        '## 시간 기반 재검증의 한계',
        '`export const revalidate = 3600` 으로 한 시간마다 다시 만들게 하면 설정은 쉽지만 글을 저장하고 한 시간 동안은 이전 화면이 나간다. 개인 블로그는 읽는 사람이 많지 않아 첫 방문자가 오래된 화면을 받는 일이 잦다.',
        '## 저장할 때 바로 무효화한다',
        createCodeBlock(
            'ts',
            `import { revalidatePath } from 'next/cache'

export const POST = async (request: Request) => {
    const { postId } = await request.json()

    revalidatePath('/')
    revalidatePath('/article')
    revalidatePath(\`/article/\${postId}\`)

    return Response.json({ revalidated: true })
}`,
        ),
        '홈, 목록, 상세 세 경로를 함께 무효화한다. 글 수나 이전 글 같은 파생 정보가 있는 화면을 빼먹으면 저장은 성공했는데 화면이 그대로인 상태가 된다. Vercel 에서는 재검증된 경로가 다음 요청 때 새로 만들어진다.',
    ),
    15: createPostBody(
        '서버 컴포넌트에서 클라이언트 컴포넌트로 props 를 넘길 때는 직렬화할 수 있는 값만 넘길 수 있다. 이벤트 핸들러 함수를 그대로 내려보내다 빌드 오류를 만난 뒤로, 경계를 어디에 두어야 하는지를 다시 생각하게 되었다. 막힌 사례와 해결 방법을 모았다.',
        '## 함수는 경계를 넘지 못한다',
        '서버 컴포넌트가 `onClick={() => ...}` 같은 함수를 클라이언트 컴포넌트의 prop 으로 넘기면 오류가 난다. 함수는 서버에서 클라이언트로 전달할 수 없기 때문이다. 서버 액션으로 선언된 함수만 예외다.',
        '## 경계를 아래로 내린다',
        createCodeBlock(
            'tsx',
            `// 서버 컴포넌트
export const PostActions = ({ postId }: { postId: number }) => <DeleteButton postId={postId} />

// delete-button.client.tsx
'use client'

export const DeleteButton = ({ postId }: { postId: number }) => (
    <button onClick={() => console.log('delete', postId)}>삭제</button>
)`,
        ),
        '이벤트가 필요한 버튼만 클라이언트 컴포넌트로 만들고 서버에서는 숫자 같은 단순한 값만 넘긴다. 파일이 하나 늘지만 클라이언트 번들에는 버튼 코드만 들어간다.',
    ),
    16: createPostBody(
        '마우스 없이 블로그를 읽어 보면 어디에 포커스가 있는지 알 수 없는 곳이 곳곳에 있었다. 포커스 링을 지우는 리셋 스타일, 본문 앞의 긴 내비게이션, 키보드로 닿지 않는 메뉴가 원인이었다. 이 세 가지를 고치며 정리한 기준을 적는다.',
        '## 포커스 링을 지우지 않는다',
        '`outline: none` 으로 포커스 링을 없앴다면 반드시 대체 표시를 둬야 한다. 마우스 클릭에는 링을 보이지 않고 키보드 이동에만 보이게 하려면 `:focus-visible` 을 쓴다.',
        createCodeBlock(
            'css',
            `:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 2px;
}`,
        ),
        '## 건너뛰기 링크',
        '페이지 맨 앞에 본문으로 바로 가는 링크를 두고, 평소에는 화면 밖에 숨겨 두었다가 포커스를 받으면 보이게 한다. 내비게이션이 아무리 길어도 Tab 한 번과 Enter 한 번으로 본문에 닿는다.',
        '## 메뉴는 button 으로',
        'div 에 onClick 을 붙인 메뉴는 Tab 으로 닿지 않고 Enter 도 받지 못한다. 동작을 일으키는 요소는 button, 이동시키는 요소는 a 를 쓰면 키보드 지원이 기본으로 따라온다.',
    ),
    17: createPostBody(
        '패키지 매니저를 npm 에서 bun 으로 바꾼 지 몇 달이 지났다. 설치가 눈에 띄게 빨라진 것은 사실이지만, 락파일 형식과 CI 설정, 일부 패키지의 설치 스크립트 때문에 손볼 곳도 있었다. 바꾼 뒤에 체감한 것과 주의할 점을 정리한다.',
        '## 설치 속도와 락파일',
        '의존성이 많은 프로젝트에서 설치 시간이 몇 배 줄었다. 락파일은 1.2 부터 텍스트 형식의 `bun.lock` 이 기본이라 변경 내용을 PR 에서 읽을 수 있다. 바이너리였던 `bun.lockb` 는 diff 로 볼 수 없어 리뷰에서 늘 건너뛰어졌다.',
        '## CI 에서는 고정 설치',
        createCodeBlock('bash', `bun install --frozen-lockfile`),
        '락파일과 `package.json` 이 어긋나면 설치를 멈추게 해서, 로컬에서 락파일을 갱신하지 않은 채 올라간 변경을 CI 에서 잡는다.',
        '## 설치 스크립트 신뢰',
        'bun 은 기본적으로 의존성의 설치 스크립트를 실행하지 않는다. 네이티브 모듈이 필요한 패키지는 `trustedDependencies` 에 직접 적어야 해서, 처음 한 번은 빌드 실패의 원인을 찾느라 시간을 썼다.',
    ),
    18: createPostBody(
        '상수를 모아 둔 표를 만들 때 `as const` 만 쓰면 값은 리터럴로 굳지만 모양 검증이 없고, 타입 표기만 쓰면 리터럴이 넓어진다. satisfies 와 as const 를 함께 쓰면 두 가지를 동시에 얻는다. 라우트와 상태 이름 표를 예로 정리한다.',
        '## as const 만 쓸 때의 허점',
        createCodeBlock(
            'ts',
            `const ROUTE = {
    HOME: '/',
    ARTICLE: '/article',
    LOG: '/lgo',
} as const`,
        ),
        '오타가 있어도 `as const` 는 아무 말도 하지 않는다. 모든 값이 문자열이어야 한다는 조건을 어디에도 적지 않았기 때문이다.',
        '## satisfies 로 모양을 검증한다',
        createCodeBlock(
            'ts',
            `const ROUTE = {
    HOME: '/',
    ARTICLE: '/article',
    LOG: '/log',
} as const satisfies Record<string, \`/\${string}\`>

type Route = (typeof ROUTE)[keyof typeof ROUTE]`,
        ),
        "값이 `/` 로 시작하지 않으면 컴파일 오류가 나고, `Route` 는 `'/' | '/article' | '/log'` 유니온으로 남는다. 타입을 따로 적지 않아도 상수에서 바로 유도된다.",
    ),
    19: createPostBody(
        '화면을 고치다 보면 의도하지 않은 곳이 바뀌는 일이 잦다. Playwright 로 주요 화면의 스크린샷을 폭과 테마별로 찍어 두고 비교하면 눈으로 놓치는 차이를 잡을 수 있다. 컨텍스트 옵션으로 폭과 다크 모드를 바꾸는 방법과 비교 기준을 정리한다.',
        '## 폭과 테마는 컨텍스트에서 정한다',
        createCodeBlock(
            'ts',
            `import { chromium } from 'playwright'

const browser = await chromium.launch()
const context = await browser.newContext({
    viewport: { width: 380, height: 800 },
    colorScheme: 'dark',
})
const page = await context.newPage()

await page.goto('http://localhost:3000/article')
await page.screenshot({ path: 'article-380-dark.png', fullPage: true })
await browser.close()`,
        ),
        '`colorScheme` 를 바꾸면 `prefers-color-scheme` 미디어 쿼리가 그대로 반응한다. 폭은 380, 768, 1280 정도면 레이아웃이 바뀌는 지점을 대부분 덮는다.',
        '## 비교는 눈으로 한 번 더',
        '`expect(page).toHaveScreenshot()` 로 기준 이미지와 자동 비교할 수 있지만, 기준 이미지 자체가 잘못된 화면이면 오류가 굳어 버린다. 바뀐 이미지는 반드시 열어서 확인한 다음 기준으로 승격한다.',
    ),
    20: createPostBody(
        '서버에서 렌더한 날짜와 브라우저에서 다시 렌더한 날짜가 다르면 React 는 hydration mismatch 경고를 낸다. 글 작성일을 `new Date()` 로 포맷하던 코드가 서버와 브라우저의 시간대 차이 때문에 이 오류를 일으켰다. 원인을 찾고 해결한 과정을 적는다.',
        '## 같은 입력이 다른 출력을 만든다',
        '`toLocaleDateString()` 은 실행 환경의 시간대와 로캘을 따른다. 서버는 UTC, 브라우저는 한국 시간대이면 같은 ISO 문자열도 날짜가 하루 다르게 나올 수 있다. 렌더 중에 `new Date()` 로 현재 시각을 읽는 코드도 같은 문제를 만든다.',
        '## 시간대를 코드에 고정한다',
        createCodeBlock(
            'ts',
            `const KST_OFFSET_MS = 9 * 60 * 60 * 1000

export const formatDate = (isoDate: string) => {
    const kst = new Date(Date.parse(isoDate) + KST_OFFSET_MS)
    const month = String(kst.getUTCMonth() + 1).padStart(2, '0')
    const day = String(kst.getUTCDate()).padStart(2, '0')

    return \`\${kst.getUTCFullYear()}.\${month}.\${day}\`
}`,
        ),
        'UTC 메서드만 써서 환경과 무관하게 같은 문자열이 나오도록 만들었다. 현재 시각이 정말 필요한 UI 는 마운트 뒤에 상태로 채운다.',
    ),
    21: createPostBody(
        '블로그에 이미지를 올리는 흐름을 세 단계로 나누었다. 서버가 업로드 토큰을 발급하고, 브라우저가 파일을 업로드 서버로 직접 보내고, 서버가 처리 결과를 확정한다. 파일이 API 서버를 거치지 않으므로 메모리와 대역폭을 아낄 수 있고, 변환은 sharp 로 한 곳에서 처리한다.',
        '## 1단계: 업로드 준비',
        '클라이언트가 준비 요청을 보내면 서버는 자산 ID 와 만료 시각이 있는 업로드 토큰을 만들어 돌려준다. 이 시점에는 데이터베이스에 자산 행이 없고, 토큰만 있으면 업로드를 시작할 수 있다.',
        '## 2단계: 직접 업로드와 변환',
        '브라우저가 토큰과 함께 파일을 업로드 서버로 보낸다. 업로드 서버는 sharp 로 이미지를 WebP 로 변환하고 크기를 읽은 뒤 R2 버킷에 `<자산 ID>.webp` 키로 저장한다. 10MB 가 넘는 파일은 클라이언트에서 먼저 막는다.',
        '## 3단계: 완료 확정',
        '저장이 끝나면 업로드 서버가 API 서버에 완료를 알리고, 그때 자산 행이 생긴다. 중간에 실패한 업로드는 행이 남지 않으므로 목록에 깨진 항목이 보이지 않는다.',
    ),
    22: createPostBody(
        '카드나 칸을 1px 선으로 나누는 격자를 만들다 보면 이웃한 칸의 테두리가 겹쳐 선이 2px 로 보이는 이중 선이 생긴다. 칸마다 테두리를 두는 대신 컨테이너 배경과 gap 으로 선을 만들면 이 문제가 사라진다. 두 가지 방법과 쓸 곳을 정리한다.',
        '## gap-px 로 선을 만든다',
        createCodeBlock(
            'html',
            `<div class="grid gap-px bg-border md:grid-cols-3">\n    <section class="bg-card">...</section>\n    <section class="bg-card">...</section>\n    <section class="bg-card">...</section>\n</div>`,
        ),
        '컨테이너 배경이 칸 사이 1px 틈으로 비쳐 선이 된다. 칸 수가 열 수로 나누어 떨어지지 않아 마지막 줄에 빈 칸이 생기면 그 자리도 선 색으로 칠해지는 단점이 있다.',
        '## 빈 칸이 생기는 목록은 한쪽 테두리만',
        '카드 수가 정해져 있지 않은 목록은 컨테이너에 위쪽과 왼쪽 테두리만 주고, 각 칸에는 오른쪽과 아래쪽 테두리만 준다. 모든 선이 정확히 한 번씩만 그려지고, 마지막 줄이 비어도 빈 자리가 선 색으로 칠해지지 않는다.',
    ),
    23: createPostBody(
        '서버 함수를 단위 테스트하려면 먼저 입출력이 분명한 순수 함수로 로직을 분리해야 한다. 요청 객체나 데이터베이스에 묶인 코드는 테스트하기 어렵다. Vitest 로 필터와 정렬 로직을 테스트하면서 어떤 경계에서 코드를 나눴는지 적는다.',
        '## 순수 함수로 나눈다',
        createCodeBlock(
            'ts',
            `export const sortPosts = (posts: readonly Post[]) =>
    [...posts].sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.postId - a.postId)`,
        ),
        '데이터를 가져오는 부분과 정렬하는 부분을 나누면 정렬은 배열만 넣고 결과를 비교하는 테스트가 된다.',
        '## 테스트는 규칙마다 하나',
        createCodeBlock(
            'ts',
            `import { describe, expect, it } from 'vitest'

describe('sortPosts', () => {
    it('같은 시각이면 postId 가 큰 글이 먼저 온다', () => {
        const result = sortPosts([
            { postId: 1, createdAt: '2026-01-01T00:00:00Z' },
            { postId: 2, createdAt: '2026-01-01T00:00:00Z' },
        ])

        expect(result.map((post) => post.postId)).toEqual([2, 1])
    })
})`,
        ),
        '테스트 이름을 문장으로 적어 두면 실패했을 때 어떤 규칙이 깨졌는지 바로 읽힌다.',
    ),
    24: createPostBody(
        'TanStack Query 의 쿼리 키를 문자열 배열로 여기저기 적으면 같은 키를 다르게 쓰는 실수가 생기고, 무효화할 때 어떤 키를 지워야 하는지 찾기 어렵다. queryOptions 로 키와 함수를 한 객체에 묶어 두면 호출하는 쪽은 객체만 받아 쓰면 된다.',
        '## 키와 함수를 한 곳에 둔다',
        createCodeBlock(
            'ts',
            `import { queryOptions } from '@tanstack/react-query'

export const QUERY_KEY = {
    POST: (id: number) => ['post', id] as const,
    POST_LIST: (page: number) => ['postList', page] as const,
}

export const postQueryOptions = (id: number) =>
    queryOptions({
        queryKey: QUERY_KEY.POST(id),
        queryFn: () => fetchPost(id),
    })`,
        ),
        '## 호출하는 쪽에서는 타입이 따라온다',
        '`useQuery(postQueryOptions(1))` 처럼 호출하면 `data` 의 타입이 `queryFn` 의 반환에서 유도된다. `queryClient.getQueryData(postQueryOptions(1).queryKey)` 도 같은 타입으로 읽힌다. 키를 바꿀 때 수정할 곳은 팩토리 한 줄이다.',
    ),
    25: createPostBody(
        '블로그 API 를 만들면서 라우트에 쿼리를 직접 쓰다 보니 한 파일이 검증, 권한, 데이터베이스 접근을 모두 하고 있었다. Route, Service, DB 세 계층으로 나누고 각 계층이 아는 것을 줄이자 테스트와 수정이 눈에 띄게 쉬워졌다.',
        '## 계층마다 아는 것이 다르다',
        'Route 는 요청을 검증하고 오류를 응답으로 바꾸는 일만 한다. Service 는 공개 글만 보여 주는 규칙 같은 도메인 로직을 갖고, DB 계층은 Drizzle 쿼리만 쓴다. 위 계층은 아래 계층의 인터페이스만 알고 구현은 모른다.',
        createCodeBlock(
            'ts',
            `type PostDb = {
    findMany: (query: PostListQuery) => Promise<Post[]>
}

export const createPostService = (db: PostDb) => ({
    list: (query: PostListQuery, isAdmin: boolean) =>
        db.findMany(isAdmin ? query : { ...query, isPublished: true, isHide: false }),
})`,
        ),
        '## 의존은 함수 인자로 넣는다',
        '서비스가 데이터베이스를 직접 import 하지 않고 팩토리 인자로 받는다. 테스트에서는 가짜 DB 객체를 넘기면 되고, 운영 코드에서는 한 곳에서 실제 구현을 조립한다.',
    ),
    26: createPostBody(
        'React 19 의 use 는 Promise 를 읽고, 준비되지 않았으면 가장 가까운 Suspense 경계의 폴백을 보여 준다. 컴포넌트마다 로딩 상태를 직접 관리하던 코드가 줄지만, Promise 를 렌더 안에서 새로 만들면 무한히 다시 요청하는 함정이 있다.',
        '## Suspense 경계가 로딩을 맡는다',
        createCodeBlock(
            'tsx',
            `const Comments = ({ commentsPromise }: { commentsPromise: Promise<Comment[]> }) => {
    const comments = use(commentsPromise)

    return <CommentList comments={comments} />
}

export const CommentSection = ({ commentsPromise }: { commentsPromise: Promise<Comment[]> }) => (
    <Suspense fallback={<CommentSkeleton />}>
        <Comments commentsPromise={commentsPromise} />
    </Suspense>
)`,
        ),
        '## Promise 는 렌더 밖에서 만든다',
        '클라이언트 컴포넌트 안에서 `use(fetchComments())` 처럼 부르면 렌더마다 새 Promise 가 만들어져 끝나지 않는다. 서버 컴포넌트에서 Promise 를 만들어 prop 으로 내려 주거나, 캐시되는 데이터 라이브러리를 거쳐야 한다.',
    ),
    27: createPostBody(
        'Next.js 15 부터 fetch 요청은 기본적으로 캐시되지 않는다. 14 까지는 같은 요청이 자동으로 캐시되어 의도치 않게 오래된 데이터를 보여 주는 일이 많았고, 그 불만을 반영해 기본값을 뒤집었다. 업그레이드하며 어떤 화면이 달라졌고 어떻게 캐시를 다시 켰는지 적는다.',
        '## 무엇이 바뀌었나',
        'GET 라우트 핸들러와 클라이언트 라우터 캐시의 기본값도 함께 바뀌었다. 페이지 이동 때 이전에 방문한 페이지를 재사용하던 `staleTime` 이 0 으로 바뀌어, 뒤로 가기가 아닌 이동은 항상 새 데이터를 받는다.',
        '## 필요한 곳만 캐시를 켠다',
        createCodeBlock(
            'ts',
            `const categories = await fetch(CATEGORY_URL, {
    cache: 'force-cache',
    next: { tags: ['categoryList'], revalidate: 2592000 },
})`,
        ),
        '카테고리처럼 거의 바뀌지 않는 데이터에만 `force-cache` 와 태그를 붙이고, 글을 저장할 때 `revalidateTag` 로 무효화한다. 기본이 캐시 없음이라서, 캐시가 필요한 곳에 명시한 코드가 의도를 그대로 드러낸다.',
    ),
    28: createPostBody(
        '마크다운을 HTML 로 바꾸는 과정은 unified 의 플러그인을 순서대로 이어 붙인 파이프라인이다. 파싱, 확장 문법, 변환, 정화, React 변환의 순서를 잘못 잡으면 스크립트가 살아남거나 일부 문법이 사라진다. 블로그에서 쓰는 순서와 이유를 정리한다.',
        '## 파이프라인의 순서',
        createCodeBlock(
            'ts',
            `const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeSlug)
    .use(rehypeSanitize, schema)
    .use(rehypeReact, production)`,
        ),
        '`remarkParse` 로 마크다운 트리를 만들고 `remarkGfm` 이 표와 체크리스트를 더한다. `remarkRehype` 에서 HTML 트리로 넘어간 뒤에 id 와 외부 링크 속성을 붙이고, 마지막에 화이트리스트로 정화한다.',
        '## 정화는 속성을 붙인 뒤에',
        '`rehypeSanitize` 를 너무 앞에 두면 뒤 단계에서 붙인 id 나 `target` 이 모두 지워진다. 허용 목록에 필요한 속성을 명시하고, 사용자가 쓴 원문에서 온 HTML 은 정화 단계를 반드시 거치게 한다.',
    ),
    29: createPostBody(
        'Radix 위에 만든 컴포넌트는 키보드와 스크린 리더 지원을 상당 부분 기본으로 갖지만, 우리가 얹은 부분에서 접근성이 깨지는 일이 많다. 브라우저 접근성 트리를 열어 컴포넌트를 하나씩 점검하며 자주 발견한 문제를 정리한다.',
        '## 접근성 트리로 확인한다',
        '개발자 도구의 접근성 패널에서 요소를 고르면 스크린 리더가 읽는 이름과 역할이 보인다. 아이콘만 있는 버튼은 이름이 비어 있는 경우가 대부분이었고, `aria-label` 하나를 붙이면 해결되었다.',
        '## 자주 놓치는 세 가지',
        '첫째, 대화 상자에 제목과 설명이 연결되지 않은 경우다. Radix 의 `Dialog.Title` 을 빼면 경고가 나온다. 둘째, 숨긴 요소에 `display: none` 대신 투명도만 줘서 포커스가 들어가는 경우다. 셋째, 색 대비가 낮은 보조 텍스트다. 대비는 라이트와 다크 테마를 따로 확인해야 한다.',
    ),
    30: createPostBody(
        'Tailwind v4 로 올리면서 `tailwind.config.js` 가 없어졌다. 설정은 CSS 안의 `@theme` 로 옮겨지고 콘텐츠 경로도 자동으로 감지된다. 설정 파일이 사라진 자리에 무엇이 들어왔고 옮길 때 무엇을 손봐야 했는지 순서대로 적는다.',
        '## CSS 가 설정 파일이 된다',
        createCodeBlock(
            'css',
            `@import 'tailwindcss';

@theme {
    --color-surface: oklch(0.99 0 0);
    --font-sans: 'Pretendard Variable', sans-serif;
    --breakpoint-3xl: 120rem;
}`,
        ),
        '`@theme` 안에 선언한 변수는 대응하는 유틸리티 클래스를 만든다. `--breakpoint-3xl` 을 선언하면 `3xl:` 접두사가 생긴다. 설정 객체를 JavaScript 로 두 번 정의하던 일이 없어졌다.',
        '## PostCSS 플러그인과 자동 감지',
        '`@tailwindcss/postcss` 플러그인 하나만 등록하면 되고, `content` 배열 없이 프로젝트 파일을 스스로 훑는다. 다만 `.gitignore` 에 있는 경로는 무시하므로, 빌드 산출물 안의 클래스를 쓰려면 `@source` 로 직접 지정해야 한다.',
    ),
    31: createPostBody(
        '블로그 프론트와 API 서버가 서브도메인으로 나뉘어 있으면 세션 쿠키가 도메인마다 따로 발급되어 로그인 상태가 이어지지 않는다. better-auth 의 크로스 서브도메인 쿠키 옵션을 켜고, 허용 출처를 정리하는 데 필요한 설정을 적는다.',
        '## 쿠키 도메인을 상위 도메인으로',
        createCodeBlock(
            'ts',
            `export const auth = betterAuth({
    advanced: {
        crossSubDomainCookies: {
            enabled: true,
            domain: 'example.com',
        },
    },
    trustedOrigins: ['https://blog.example.com'],
})`,
        ),
        '`domain` 을 상위 도메인으로 두면 같은 쿠키를 모든 서브도메인이 공유한다. 대신 같은 도메인 아래의 다른 서비스도 세션 쿠키를 받을 수 있으므로, 서브도메인에 올리는 서비스를 신뢰할 수 있어야 한다.',
        '## 요청에는 쿠키를 같이 보낸다',
        "브라우저에서 API 를 부를 때 `credentials: 'include'` 가 없으면 쿠키가 실리지 않는다. 서버는 CORS 에서 정확한 출처를 지정하고 자격 증명을 허용해야 하며, 와일드카드 출처는 자격 증명 요청에서 쓸 수 없다.",
    ),
    32: createPostBody(
        '외부에서 들어오는 데이터는 타입을 믿을 수 없다. 타입 가드 함수를 손으로 쓰면 검사가 빠지기 쉽고, 타입과 검사가 따로 늙는다. Zod 의 parse 를 경계에 두면 검증과 타입 좁히기를 한 번에 하고 나머지 코드는 좁혀진 타입만 믿고 쓰면 된다.',
        '## unknown 에서 시작한다',
        createCodeBlock(
            'ts',
            `const postSchema = z.object({
    postId: z.number(),
    title: z.string(),
    tags: z.array(z.object({ tagId: z.number(), tag: z.string() })),
})

const loadPost = async (id: number) => {
    const response = await fetch(\`/api/posts/\${id}\`)
    const json: unknown = await response.json()

    return postSchema.parse(json)
}`,
        ),
        '`as Post` 로 단언하면 서버가 모양을 바꿨을 때 오류가 한참 뒤 엉뚱한 곳에서 터진다. parse 는 경계에서 바로 실패하므로 원인이 가깝다.',
        '## 실패를 값으로 다룰 때',
        '실패해도 흐름이 계속되어야 하는 곳에서는 `safeParse` 를 쓴다. 결과의 `success` 로 분기하면 오류 객체와 데이터의 타입이 각각 좁혀진다.',
    ),
    33: createPostBody(
        'next/image 에 sizes 를 주지 않으면 브라우저는 이미지가 화면 전체 폭으로 그려진다고 가정하고 큰 후보를 고른다. 카드 안의 작은 썸네일이 데스크톱에서 수백 킬로바이트를 받던 이유가 이것이었다. sizes 를 레이아웃에 맞게 적자 전송량이 크게 줄었다.',
        '## sizes 는 레이아웃을 알려 주는 힌트다',
        createCodeBlock(
            'tsx',
            `<Image
    src={post.thumbnail}
    alt={post.title}
    width={640}
    height={360}
    sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
/>`,
        ),
        '3열, 2열, 1열 격자와 같은 값을 적는다. 브라우저는 이 정보로 srcset 에서 가장 가까운 후보를 고른다.',
        '## priority 는 첫 이미지만',
        '`priority` 는 이미지를 미리 불러오게 하므로 화면 맨 위의 가장 큰 이미지에만 쓴다. 모든 이미지에 붙이면 우선순위가 전부 같아져 아무 효과가 없고 오히려 초기 요청만 늘어난다.',
    ),
    34: createPostBody(
        'React Compiler 를 켜고 코드베이스에서 useMemo 와 useCallback 을 지웠다. 컴파일러가 빌드 시점에 컴포넌트를 분석해 필요한 곳에 메모이제이션을 넣어 주기 때문에 손으로 적은 의존성 배열이 오히려 방해가 되었다. 켜는 방법과 지워도 되는 기준을 정리한다.',
        '## 설정은 한 줄이다',
        createCodeBlock('ts', `const nextConfig: NextConfig = {\n    reactCompiler: true,\n}`),
        '`babel-plugin-react-compiler` 를 설치하고 옵션을 켜면 된다. 규칙을 어기는 컴포넌트는 컴파일에서 건너뛰고 일반 컴포넌트처럼 동작하므로, 한꺼번에 바꾸어도 화면이 깨지지는 않는다.',
        '## 지워도 되는 것과 남길 것',
        '렌더 중 계산한 값을 감싼 `useMemo` 와 자식에 넘기는 함수를 감싼 `useCallback` 은 대부분 지워도 된다. 다만 외부 라이브러리가 참조 동일성을 요구하는 경우나 이펙트 의존성에 쓰이는 값은 한 번 확인하고 지운다. 린트의 훅 규칙을 켜 두면 컴파일러가 건너뛴 컴포넌트도 알려 준다.',
    ),
    35: createPostBody(
        '이 블로그의 댓글 운영 방침을 안내합니다. 글에 대한 의견, 질문, 정정은 언제든 환영하지만 홍보성 글과 욕설은 예고 없이 삭제합니다. 비밀 댓글과 댓글 수정 · 삭제 방법도 함께 적었습니다.',
        '## 삭제되는 댓글',
        '광고나 홍보 링크, 특정인을 비방하는 내용, 글과 관계없는 반복 게시물은 삭제합니다. 삭제된 댓글은 복구되지 않습니다.',
        '## 비밀 댓글',
        '댓글을 쓸 때 비밀 댓글을 고르면 작성자 본인과 블로그 운영자만 내용을 볼 수 있고, 다른 방문자에게는 비밀 댓글이라는 표시만 보입니다. 연락이 필요한 문의는 비밀 댓글로 남겨 주세요.',
        '## 수정과 삭제',
        '본인이 쓴 댓글은 로그인한 상태에서 직접 수정하거나 삭제할 수 있습니다. 수정한 댓글에는 수정됨 표시가 붙습니다. 댓글이 닫힌 글에서는 새 댓글을 쓸 수 없지만 기존 댓글은 그대로 읽을 수 있습니다.',
    ),
    37: createPostBody(
        '긴 글을 읽을 때 지금 어디쯤인지 알려 주는 방법으로 스크롤바 위에 목차 표시를 얹어 보았다. 헤딩 위치를 스크롤바 길이에 비례해 점으로 찍고, 현재 읽는 구역을 강조하고, 점을 누르면 그 헤딩으로 이동한다. 구현하며 정한 것들을 적는다.',
        '## 헤딩 위치를 비율로 바꾼다',
        '각 헤딩의 `offsetTop` 을 문서 전체 높이로 나누면 0 과 1 사이의 비율이 나온다. 이 비율에 스크롤바 트랙의 높이를 곱해 표시를 놓는다. 이미지가 늦게 로드되어 문서 높이가 바뀔 수 있으므로 `ResizeObserver` 로 다시 계산한다.',
        '## 현재 구역은 스크롤 위치로',
        createCodeBlock(
            'ts',
            `const getActiveIndex = (offsets: readonly number[], scrollTop: number) =>
    offsets.findLastIndex((offset) => offset <= scrollTop + ACTIVE_MARGIN)`,
        ),
        '스크롤 이벤트마다 계산하되 결과가 바뀔 때만 상태를 갱신한다. 이벤트 핸들러가 무거워지지 않도록 헤딩 위치는 미리 계산해 두고 스크롤 중에는 비교만 한다.',
        '## 키보드로도 닿게 한다',
        '표시를 링크로 만들어 Tab 으로 이동할 수 있게 하고 `aria-label` 에 헤딩 제목을 넣는다. 마우스로만 쓸 수 있는 장식이 되지 않도록 하는 것이 접근성의 최소 기준이다.',
    ),
    39: createPostBody(
        '로컬에서는 잘 되던 배포가 Vercel 에서 설치 단계부터 실패했다. 원인은 로컬 bun 이 bun.lock 을 lockfileVersion 2 로 다시 써 두었는데 Vercel 빌드 이미지의 bun 이 그 버전을 읽지 못한 것이었다. 증상을 확인한 순서와 해결 방법을 기록한다.',
        '## 증상: 락파일을 읽을 수 없다',
        '빌드 로그의 install 단계에서 락파일 버전을 지원하지 않는다는 취지의 오류가 나고 바로 종료되었다. 코드 변경은 없었고, 직전 커밋에서 의존성을 올리며 락파일이 새로 쓰인 것이 유일한 차이였다.',
        '## 확인한 것',
        createCodeBlock('bash', `head -n 3 bun.lock\nbun --version`),
        '락파일 첫 부분의 `lockfileVersion` 값과 로컬 bun 버전을 확인하고, Vercel 빌드 로그에 찍힌 bun 버전과 비교했다. 로컬이 더 새 버전이라 더 높은 락파일 형식을 쓰고 있었다.',
        '## 해결',
        'Vercel 이 쓰는 bun 버전이 읽을 수 있는 형식인 lockfileVersion 1 로 락파일을 다시 쓰고 커밋했다. 이후에는 로컬 bun 을 올리기 전에 Vercel 의 bun 버전을 먼저 확인한다.',
    ),
    44: createPostBody(
        'Next.js 16 에서는 middleware 가 proxy 로 이름이 바뀌었다. 파일은 proxy.ts 로, 내보내는 함수 이름도 proxy 로 바꾸면 되고 동작의 대부분은 그대로다. 옮기는 순서를 정리하는 중이고 아직 실제 프로젝트에서 검증하지 않은 항목이 있다.',
        '## 바뀌는 것',
        '파일 이름과 함수 이름이 바뀌고, 요청 전에 실행되는 위치는 같다. 매처 설정은 그대로 쓸 수 있다.',
        createCodeBlock(
            'ts',
            `import { NextResponse, type NextRequest } from 'next/server'

export const proxy = (request: NextRequest) => {
    if (!request.cookies.has('session')) return NextResponse.redirect(new URL('/login', request.url))

    return NextResponse.next()
}

export const config = { matcher: ['/write', '/edit/:path*'] }`,
        ),
        '## 확인할 것',
        '런타임 기본값과 요청 헤더를 덧붙이는 방식이 문서에 어떻게 적혀 있는지 다시 읽고, 인증 확인을 프록시에만 맡기지 않고 서버 컴포넌트에서도 검사하는지 점검한다.',
    ),
}
