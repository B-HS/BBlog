import { createCodeBlock, createPostBody } from '@entities/post-body.util'

export const GENERAL_POST_BODIES_1: Record<number, string> = {
    2: createPostBody(
        'React 18 은 이벤트 핸들러 밖에서 일어난 상태 갱신도 한 번의 렌더로 묶는다. Promise 콜백이나 setTimeout 안에서 setState 를 여러 번 불러도 화면은 한 번만 다시 그려진다. 17 까지는 React 이벤트 핸들러 안에서만 배칭이 일어났기 때문에, 이 차이가 실제로 렌더 횟수를 얼마나 바꾸는지 작은 예제로 직접 세어 보고 업그레이드할 때 확인할 항목까지 정리했다.',
        '## 17 까지는 이벤트 핸들러 안에서만 묶였다',
        'React 17 에서는 fetch 의 then 안에서 setState 를 두 번 부르면 렌더가 두 번 일어났다. 첫 번째 setState 가 끝나는 순간 화면이 한 번 그려지고, 두 번째 setState 에서 다시 그려지기 때문에 중간 상태가 화면에 잠깐 비쳤다. 로딩 플래그는 이미 꺼졌는데 데이터는 아직 비어 있는 프레임이 생기는 식이다.',
        'React 18 에서 `createRoot` 로 앱을 마운트하면 갱신이 일어난 위치와 상관없이 같은 틱 안의 갱신은 하나로 묶인다. 기존 `ReactDOM.render` 를 그대로 쓰고 있으면 이전 동작이 유지되므로, 마운트 코드부터 확인해야 한다. Next.js 를 쓰면 프레임워크가 루트를 만들어 주기 때문에 따로 손댈 일이 없다.',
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
        '클릭 한 번에 로그가 한 줄만 찍힌다. 17 에서는 두 줄이었다. 갱신 두 개가 같은 태스크 안에서 일어났고, React 가 그것을 모아서 렌더를 한 번만 예약했기 때문이다.',
        '## 배칭을 일부러 끊어야 할 때',
        '드물지만 갱신 직후 DOM 의 크기를 읽어야 하는 경우가 있다. 이때는 `react-dom` 의 `flushSync` 로 해당 갱신을 즉시 화면에 반영할 수 있다. 다만 렌더가 늘어나는 만큼 비용이 드니 정말 필요한 곳에서만 쓴다.',
        '- 대부분의 화면에서는 배칭 덕분에 코드를 고치지 않아도 렌더가 줄어든다\n- 렌더 횟수에 의존하던 테스트는 기대값을 다시 확인한다\n- 레이아웃 측정이 필요한 곳만 `flushSync` 로 감싼다',
        '## 상태가 많은 화면에서의 차이',
        '입력 폼처럼 상태가 여러 개인 화면에서 차이가 가장 크게 느껴졌다. 서버에서 받은 값으로 폼 필드 여러 개를 한꺼번에 채우는 코드는 17 에서 필드 수만큼 렌더가 일어났다. 18 에서는 한 번에 묶여서 입력창이 한 번만 깜빡이고, 중간 상태가 화면에 잠깐 비치는 일도 사라졌다. 개발 도구의 프로파일러로 기록해 보면 렌더 횟수가 절반 이하로 줄어든 것이 숫자로 보인다.',
        '## 업그레이드할 때 확인한 것',
        '- 마운트 코드가 `createRoot` 를 쓰는지 확인한다\n- 렌더 횟수를 세던 테스트나 로그가 있다면 기대값을 갱신한다\n- 갱신 직후 DOM 크기를 읽는 코드가 있다면 `flushSync` 가 필요한지 판단한다',
    ),
    3: createPostBody(
        'Next.js 13 의 app 디렉터리로 블로그를 옮기면서 가장 먼저 부딪힌 것은 모든 컴포넌트가 기본적으로 서버 컴포넌트라는 점이었다. useState 를 쓰는 파일에 use client 를 붙이는 일부터 레이아웃이 다시 렌더되지 않는 동작, 데이터를 가져오는 방식의 변화까지 페이지 라우터와 다르게 움직인 부분을 순서대로 적어 둔다. 한 번에 옮기지 않고 라우트 단위로 나눠 옮긴 과정도 함께 남긴다.',
        '## 왜 옮겼나',
        '페이지 라우터에서는 데이터를 `getServerSideProps` 나 `getStaticProps` 로 가져와 페이지 컴포넌트의 props 로 받았다. 블로그 글 상세는 글, 이전 글, 다음 글, 댓글이 모두 한 함수에 모이고, 일부만 필요한 화면도 전부 기다려야 했다. app 디렉터리는 컴포넌트가 필요한 데이터를 직접 가져오고, 느린 부분만 Suspense 로 나눠 먼저 보여 줄 수 있다는 점이 가장 컸다.',
        '> 한 번에 다 옮기지 않아도 된다. pages 와 app 은 같은 프로젝트에서 공존하고, 같은 경로만 겹치지 않으면 된다.',
        '그래서 구조가 단순한 소개 페이지부터 옮기고, 데이터가 많은 글 상세는 마지막으로 미뤘다. 중간에 문제가 생기면 라우트 하나만 되돌리면 되기 때문이다.',
        '## 서버 컴포넌트가 기본값이다',
        '훅이나 브라우저 이벤트가 필요한 파일에만 `use client` 를 붙인다. 처음에는 페이지 전체에 붙이고 싶어지지만, 경계를 위로 올릴수록 번들에 들어가는 코드가 늘어난다. 클릭이나 입력을 다루는 리프 컴포넌트만 따로 빼서 경계를 가장 아래에 두는 쪽이 낫다.',
        '서버 컴포넌트에서는 `useState`, `useEffect`, 브라우저 전용 객체를 쓸 수 없고, 클라이언트 컴포넌트에 함수를 props 로 넘길 수도 없다. 오류 메시지가 꽤 친절해서 어디에 경계를 두어야 하는지는 빌드가 알려 준다.',
        '## 레이아웃은 이동해도 다시 렌더되지 않는다',
        'layout 은 같은 레이아웃 안에서 이동할 때 상태를 유지하고 다시 렌더되지 않는다. 그래서 현재 경로를 보고 활성 메뉴를 표시하려면 서버 컴포넌트가 아니라 클라이언트 컴포넌트에서 `usePathname` 을 읽어야 한다. 헤더 전체를 클라이언트로 만들 필요는 없고, 링크 하나만 클라이언트로 만들면 된다.',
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
        '## 데이터는 컴포넌트에서 직접 가져온다',
        '`getServerSideProps` 가 사라진 자리에는 그냥 `async` 컴포넌트가 들어온다. 글 상세 페이지는 params 로 받은 id 로 글을 가져와 바로 렌더한다.',
        createCodeBlock(
            'tsx',
            `const ArticlePage = async ({ params }: { params: { id: string } }) => {
    const post = await getPost(Number(params.id))

    if (!post) notFound()

    return <PostDetail post={post} />
}

export default ArticlePage`,
        ),
        '존재하지 않는 글은 `notFound()` 를 부르면 가장 가까운 `not-found.tsx` 가 렌더된다. 예전에는 props 에 `notFound: true` 를 담아 돌려주던 일이다.',
        '## 파일 이름이 곧 동작이다',
        'app 디렉터리에서는 약속된 파일 이름이 화면의 역할을 정한다. 처음에는 파일이 너무 많아 보이지만, 로딩과 오류 화면을 컴포넌트 안에서 분기하던 코드가 사라지는 효과가 크다.',
        '| 파일 | 역할 | 주의할 점 |\n| --- | --- | --- |\n| `page.tsx` | 경로의 화면 | 이 파일이 있어야 경로가 열린다 |\n| `layout.tsx` | 하위 경로가 공유하는 틀 | 이동해도 다시 렌더되지 않는다 |\n| `loading.tsx` | Suspense 폴백 | 같은 폴더의 page 를 감싼다 |\n| `error.tsx` | 오류 경계 | 클라이언트 컴포넌트여야 한다 |\n| `not-found.tsx` | 없는 경로 화면 | `notFound()` 호출 때 쓰인다 |',
        '## 메타데이터도 함수로 옮긴다',
        '`next/head` 는 app 디렉터리에서 동작하지 않는다. 대신 `generateMetadata` 를 export 하면 글 제목과 설명으로 title 과 Open Graph 정보를 만들 수 있다. 같은 글을 가져오는 요청이 페이지와 메타데이터에서 두 번 일어나는 것처럼 보이지만, 같은 URL 의 fetch 는 렌더 동안 자동으로 중복이 제거된다.',
        '## 옮긴 순서',
        '1. 루트 `layout.tsx` 를 만들고 `_app.tsx`, `_document.tsx` 의 내용을 옮긴다\n2. 정적인 소개 페이지처럼 데이터가 없는 라우트부터 옮긴다\n3. 목록 페이지를 옮기고 `loading.tsx` 로 스켈레톤을 분리한다\n4. 글 상세를 옮기면서 댓글을 Suspense 로 나눈다\n5. 마지막으로 `pages` 디렉터리와 API 라우트를 정리한다',
        '## 두 라우터가 공존하는 동안 겪은 일',
        '같은 경로를 pages 와 app 양쪽에 만들면 빌드가 오류로 멈춘다. 처음에는 목록을 app 으로 옮기면서 pages 쪽 파일을 지우지 않아 개발 서버가 계속 같은 경로 충돌을 알려 주었다. 옮기는 날에는 파일을 복사하지 말고 이동한 뒤 바로 옛 파일을 지우는 순서로 일했다.',
        '또 하나는 공통 코드의 위치였다. pages 에서 쓰던 `_app.tsx` 의 전역 스타일과 프로바이더는 app 의 루트 레이아웃으로 옮겨야 하는데, 프로바이더가 훅을 쓰므로 클라이언트 컴포넌트로 따로 분리해야 했다. 루트 레이아웃은 서버 컴포넌트로 두고, 그 안에서 클라이언트 프로바이더 하나가 children 을 감싸는 형태가 가장 단순했다.',
        createCodeBlock(
            'tsx',
            `import type { ReactNode } from 'react'

import { Providers } from '@/app/providers'

const RootLayout = ({ children }: { children: ReactNode }) => (
    <html lang='ko'>
        <body>
            <Providers>{children}</Providers>
        </body>
    </html>
)

export default RootLayout`,
        ),
        '`html` 과 `body` 태그는 루트 레이아웃에서 직접 쓴다. `_document.tsx` 에서 하던 `lang` 속성 지정과 폰트 클래스 적용이 모두 이 파일로 모인다는 점이 처음에는 낯설었지만, 한 파일에서 문서의 뼈대를 모두 볼 수 있어서 오히려 읽기 쉬웠다.',
        '## 정적 경로는 generateStaticParams 로',
        '`getStaticPaths` 가 하던 일은 `generateStaticParams` 가 맡는다. 글 상세 경로를 빌드할 때 미리 만들어 두려면 글 목록에서 id 만 뽑아 객체 배열로 돌려주면 된다. 목록에 없는 id 가 들어오면 기본값으로는 요청 시점에 새로 만들어 캐시하므로, 새 글을 올릴 때마다 다시 빌드할 필요가 없다. `fallback` 옵션이 사라진 대신 `dynamicParams` 로 같은 선택을 한다.',
        createCodeBlock(
            'ts',
            `export const generateStaticParams = async () => {
    const posts = await getPostIdList()

    return posts.map((post) => ({ id: String(post.postId) }))
}`,
        ),
        '반환하는 값이 문자열이어야 한다는 점에서 한 번 막혔다. 숫자를 그대로 돌려주면 타입 오류 없이 빌드는 통과하지만 경로가 만들어지지 않았다. params 는 항상 문자열이라고 생각하면 실수가 줄어든다.',
        '## 폰트와 이미지도 같이 손본다',
        '`next/font` 로 웹 폰트를 불러오면 빌드 때 폰트 파일을 내려받아 같은 도메인에서 제공하므로 외부 요청이 사라지고, 글꼴이 바뀌면서 레이아웃이 밀리는 현상도 줄어든다. 이미지는 `next/image` 를 그대로 쓰되, 13 에서 `Image` 의 내부 구조가 바뀌어 감싸던 `span` 이 없어졌다. 이 감싸던 요소에 의존해 스타일을 짜 둔 곳은 모두 고쳐야 했다.',
        '## 클라이언트 경계를 정하는 기준',
        '파일마다 `use client` 를 붙일지 말지 판단하는 일이 가장 자주 반복되었다. 몇 번 시행착오를 겪으며 아래 순서로 묻는 습관이 생겼다.',
        '1. 이 컴포넌트가 상태나 이펙트 같은 훅을 쓰는가\n2. 클릭, 입력, 스크롤처럼 브라우저 이벤트를 직접 다루는가\n3. `window` 나 `localStorage` 같은 브라우저 전용 객체를 읽는가\n4. 클라이언트 전용 라이브러리를 부르는가',
        '넷 중 하나라도 해당하면 클라이언트 컴포넌트다. 하나도 해당하지 않으면 서버 컴포넌트로 두고, 부모가 클라이언트라면 그 안에서 서버 컴포넌트를 import 하지 말고 children 으로 받는다. 서버 컴포넌트를 클라이언트 컴포넌트의 children 으로 넘기는 것은 허용되지만, 클라이언트 파일 안에서 서버 컴포넌트를 import 하면 그 컴포넌트도 클라이언트로 취급된다.',
        '## 캐시는 아직 조심스럽다',
        '옮기고 나서 가장 당황한 것은 같은 요청이 어느 순간은 캐시되고 어느 순간은 새로 불러와진다는 점이었다. 개발 서버에서는 매번 새로 가져오는 것처럼 보이는데 배포하면 오래된 데이터가 남아 있는 식이다. 지금은 fetch 마다 캐시 옵션을 명시하고, 글을 저장할 때 해당 경로를 직접 무효화하는 방식으로 눈에 보이게 관리하고 있다.',
        '## 개발 경험은 어떻게 달라졌나',
        '개발 서버는 라우트마다 필요한 부분만 컴파일해서 처음 열 때의 대기가 이전보다 짧아졌다. 파일을 고치면 해당 컴포넌트만 갱신되는 빠른 새로고침도 서버 컴포넌트에서 잘 동작했다. 반면 서버 컴포넌트에서 찍은 로그는 브라우저 콘솔이 아니라 터미널에 나온다는 점에 익숙해지는 데 시간이 걸렸다. 어느 쪽에서 실행되는 코드인지에 따라 확인할 곳이 달라진다.',
        '- 서버 컴포넌트의 로그는 개발 서버를 실행한 터미널에 찍힌다\n- 클라이언트 컴포넌트는 서버 렌더 때 한 번, 브라우저에서 한 번 실행되므로 로그가 양쪽에 나온다\n- 오류 화면은 개발 모드에서 원인 위치까지 보여 주므로 먼저 읽는다',
        '## 의존성도 함께 점검했다',
        '서버 컴포넌트에서 쓸 수 없는 라이브러리가 몇 가지 있었다. 훅이나 브라우저 전용 객체를 쓰는 패키지는 그대로 서버 컴포넌트에서 가져오면 오류가 난다. 이런 패키지는 `use client` 가 붙은 얇은 래퍼 파일을 만들어 감쌌다. 패키지 자체를 바꾸지 않고도 경계 안쪽으로 가둘 수 있어서 부담이 적었다.',
        '## 정리',
        '가장 큰 변화는 어디까지가 서버이고 어디부터가 클라이언트인지를 파일마다 의식하게 된다는 점이다. 처음 이틀은 오류 메시지와 씨름했지만, 경계를 아래에 두는 습관이 생기자 번들 크기도 눈에 띄게 줄었다. 아직 캐시 동작은 완전히 이해했다고 말하기 어려워서, 다음 글에서 따로 다룰 생각이다.',
    ),
    4: createPostBody(
        'API 응답 타입을 매번 손으로 적다 보면 성공 응답과 실패 응답을 구분하는 코드가 곳곳에 퍼진다. 판별 유니온과 제네릭 제약을 함께 쓰면 success 필드 하나로 data 와 error 의 타입이 자동으로 좁혀지고, 호출하는 쪽에서는 분기 하나만 쓰면 된다. 블로그 API 클라이언트에서 실제로 쓰는 형태를 단계별로 정리하고 자주 만나는 타입 오류의 원인도 같이 적는다.',
        '## 응답 모양부터 정한다',
        '서버는 항상 같은 봉투에 담아 응답한다. 성공이면 `success: true` 와 `data`, 실패이면 `success: false` 와 `error` 다. 이렇게 정해 두면 클라이언트의 모든 호출이 같은 방식으로 풀린다.',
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
        '`success` 가 리터럴 타입이라 `if` 안에서 `response.error` 가 보이고, 그 뒤에서는 `response.data` 가 `T` 로 확정된다. 두 필드가 모두 선택적인 하나의 객체 타입으로 적으면 이 좁히기가 일어나지 않는다. 호출할 때마다 `data?.` 를 붙이게 되는 것이 그 신호다.',
        '## extends 로 허용 범위를 좁힌다',
        '제네릭에 아무 제약이 없으면 함수 안에서 속성에 접근할 수 없다. `K extends keyof T` 처럼 키를 다른 타입 매개변수에 묶어 두면 존재하지 않는 키를 넘기는 실수를 컴파일 단계에서 막을 수 있다.',
        createCodeBlock(
            'ts',
            `const pick = <T extends object, K extends keyof T>(source: T, keys: readonly K[]): Pick<T, K> =>
    Object.fromEntries(keys.map((key) => [key, source[key]])) as Pick<T, K>`,
        ),
        '`pick(post, ["title", "slug"])` 처럼 부르면 `slug` 가 `Post` 에 없을 때 바로 오류가 난다. 반환 타입도 고른 키만 남은 `Pick` 이라서 이후 코드가 없는 속성을 읽으려 하면 막힌다.',
        '## 자주 만나는 오류',
        '- `Type is not assignable to type never`: 유니온을 좁힌 뒤 남은 가지가 없다는 뜻이다. 판별 필드의 리터럴이 서로 다른지 확인한다\n- `Property does not exist on type`: 좁히기 전에 속성을 읽었다. `if` 의 가드를 먼저 둔다\n- 제네릭이 `unknown` 으로 추론된다: 인자로 타입을 유도할 단서가 없다. 반환 타입이 아니라 입력에서 `T` 가 나오도록 시그니처를 바꾼다',
        '## 조건부 타입으로 응답에서 데이터만 꺼내기',
        '봉투를 벗기는 함수의 반환 타입을 손으로 적고 싶지 않을 때가 있다. 서비스 함수가 `ApiResponse<Post[]>` 를 돌려준다면 그 안의 데이터 타입이 `Post[]` 라는 사실은 이미 타입에 들어 있다. 조건부 타입과 `infer` 를 쓰면 그 정보를 꺼낼 수 있다.',
        createCodeBlock(
            'ts',
            `type DataOf<R> = R extends { success: true; data: infer D } ? D : never

type PostListData = DataOf<ApiResponse<Post[]>>`,
        ),
        '`R` 이 성공 가지와 맞으면 `data` 의 타입을 `D` 로 잡아 돌려주고, 아니면 `never` 가 된다. 유니온에 분배되기 때문에 실패 가지는 자동으로 사라지고 성공 가지의 데이터 타입만 남는다. 응답 타입이 바뀌면 이 타입도 같이 바뀌므로 따로 관리할 것이 없다.',
        '## 던질 것인가 돌려줄 것인가',
        '`unwrap` 은 실패를 예외로 바꾼다. 호출하는 쪽이 에러 경계나 쿼리 라이브러리의 오류 처리에 맡기고 싶을 때 맞는 방식이다. 반대로 실패를 화면에서 직접 분기해야 한다면 `ApiResponse` 를 그대로 돌려주고 호출부에서 `success` 로 나누는 편이 낫다. 같은 타입으로 두 방식을 모두 지원할 수 있다는 점이 판별 유니온의 장점이다.',
        '## 호출하는 쪽의 모습',
        '타입을 이렇게 잡아 두면 서비스 함수는 응답을 풀고 데이터만 다루는 짧은 코드가 된다. 오류 분기가 한 곳에 모여 있어서 호출부마다 같은 방어 코드를 반복하지 않아도 된다.',
        createCodeBlock(
            'ts',
            `const loadTitles = async () => {
    const response = await fetchPostList()
    const posts = unwrap(response)

    return posts.map((post) => post.title)
}`,
        ),
        '`posts` 의 타입은 `Post[]` 로 확정되어 있고, 실패했다면 이 줄에 닿기 전에 예외가 던져졌다. 읽는 사람은 성공한 경로만 따라가면 되고, 실패의 처리는 에러 경계나 쿼리 라이브러리에 맡긴다.',
        '제네릭이 너무 많아지는 것도 경계한다. 타입 매개변수가 네 개를 넘어가면 호출하는 사람이 읽기 어렵고 오류 메시지도 길어진다. 그럴 때는 매개변수를 줄이는 대신 입력 객체 하나의 타입으로 묶거나, 기본값을 지정해 대부분의 호출에서 생략되게 한다.',
        '## 정리',
        '타입을 더 정교하게 만드는 일보다 서버와 클라이언트가 같은 봉투를 쓰도록 약속하는 일이 먼저다. 봉투가 정해지면 유니온 하나와 제네릭 함수 몇 개로 대부분의 호출이 정리된다.',
    ),
    5: createPostBody(
        'Tailwind 를 쓰면 색과 간격을 클래스에 바로 적게 되는데, 프로젝트가 커질수록 같은 값이 여기저기 복제된다. 색을 CSS 변수로 한 겹 감싸고 컴포넌트에는 의미 이름만 쓰도록 바꾸자 테마 전환과 색 조정이 한 곳에서 끝났다. 그 구조와 이름을 정할 때 지킨 기준을 정리한다. 이 글에서는 토큰의 이름을 정하는 기준과 라이트와 다크 두 테마를 함께 다루는 방법까지 이어서 적는다.',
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
        '## 이름을 정하는 기준',
        '- 색 이름이 아니라 쓰임새로 짓는다: `blue-500` 이 아니라 `accent`\n- 배경과 글자는 짝으로 둔다: `surface` 와 `surface-foreground`\n- 상태는 접미사로 나눈다: `accent-hover`, `accent-muted`',
        '## 변수 값을 어떤 형식으로 둘까',
        '색 값을 `hsl()` 전체가 아니라 채널 숫자만 변수에 두면 Tailwind 의 투명도 문법과 함께 쓸 수 있다. `bg-surface/80` 처럼 투명도를 클래스로 줄 수 있어서 반투명한 헤더 배경을 만들 때 변수를 하나 더 만들 필요가 없다. 대신 설정에서 `hsl(var(--surface) / <alpha-value>)` 형태로 감싸야 하므로, 이 한 줄을 모든 토큰이 똑같이 따르게 해 두었다.',
        '## 라이트와 다크를 따로 본다',
        '변수만 바꿔 다크 모드를 만들었다고 대비까지 맞는 것은 아니다. 보조 텍스트가 라이트에서는 충분히 진한데 다크에서는 배경에 묻히는 일이 흔하다. 두 테마에서 같은 화면을 나란히 찍어 보고 가장 흐린 텍스트부터 조정한다.',
        '## 토큰을 문서로 남긴다',
        '토큰이 늘어나면 어떤 이름이 어디에 쓰이는지 기억하기 어려워진다. 이름과 역할, 라이트와 다크의 값을 한 장의 표로 만들어 두고 새 토큰을 추가할 때마다 갱신한다. 표가 있으면 비슷한 역할의 토큰을 중복해서 만드는 일을 막을 수 있다.',
        '| 토큰 | 역할 | 라이트 | 다크 |\n| --- | --- | --- | --- |\n| `surface` | 페이지와 카드의 배경 | 흰색 | 아주 어두운 남색 |\n| `muted` | 보조 영역의 배경 | 옅은 회색 | 어두운 회색 |\n| `accent` | 강조와 링크 | 파랑 | 밝은 파랑 |',
    ),
    6: createPostBody(
        '폼 검증 규칙과 폼 값의 타입을 따로 적으면 둘이 어긋나는 순간이 반드시 온다. Zod 스키마를 한 번만 정의하고 타입은 `z.infer` 로 꺼내 쓰면 검증과 타입이 항상 같은 출처를 가진다. react-hook-form 과 연결하는 방법과 서버에서 같은 스키마를 다시 쓰는 방법까지 정리한다. 두 번째로 서버에서 같은 스키마를 다시 쓰는 방법과 숫자 입력을 다룰 때 변환을 어디서 해야 하는지도 함께 적어 둔다.',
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
        '필드를 하나 추가하면 스키마에 한 줄만 쓰면 되고, 폼 값 타입과 기본값의 오류가 컴파일 단계에서 바로 드러난다.',
        '## react-hook-form 과 연결하기',
        '`@hookform/resolvers` 의 `zodResolver` 에 스키마를 넘기면 제출 시점에 검증이 돌고, 실패한 필드의 메시지가 `formState.errors` 로 들어온다. 서버에서도 같은 스키마로 한 번 더 파싱하면 클라이언트 검증을 우회한 요청도 같은 규칙으로 걸러진다.',
        createCodeBlock(
            'tsx',
            `const form = useForm<PostFormValues>({
    resolver: zodResolver(postFormSchema),
    defaultValues: { title: '', description: '', categoryId: 1 },
})`,
        ),
        '## 서버에서도 같은 스키마를 쓴다',
        '클라이언트 검증은 사용자 편의를 위한 것이고 보안 경계가 아니다. 라우트 핸들러에서도 같은 스키마로 `safeParse` 를 돌려 실패하면 400 으로 응답한다. 스키마를 공유 폴더에 두면 두 곳이 같은 규칙을 쓰므로, 한쪽만 고쳐서 어긋나는 일이 없다.',
        '## 오류 메시지는 스키마에 둔다',
        '메시지를 컴포넌트마다 따로 적으면 같은 규칙에 문구가 두세 가지로 갈라진다. `min(1, "제목을 입력하세요")` 처럼 규칙 옆에 메시지를 두면 폼과 서버 응답이 같은 문구를 보여 준다. 다국어가 필요해지면 그때 메시지를 키로 바꾸면 된다.',
        '## 숫자 입력은 변환이 필요하다',
        'HTML 입력은 값을 문자열로 돌려준다. 선택 상자의 카테고리 id 가 숫자여야 한다면 `z.coerce.number()` 를 쓰거나 `register` 의 `valueAsNumber` 옵션으로 변환한다. 어느 쪽을 쓰든 한 곳에서만 변환하고, 스키마가 기대하는 타입과 입력이 내놓는 타입이 같은지 확인한다.',
    ),
    7: createPostBody(
        'App Router 에서 서버 컴포넌트가 데이터를 가져오는 방법은 크게 세 가지다. 서버 컴포넌트에서 직접 fetch 하기, 라우트 핸들러를 거치기, 클라이언트에서 TanStack Query 로 부르기. 어떤 상황에 무엇을 고르는지, 캐시와 revalidate 설정이 각각 어떻게 달라지는지, 그리고 한 화면에서 여러 요청을 보낼 때 생기는 워터폴을 어떻게 피하는지까지 블로그를 만들며 겪은 순서대로 정리했다.',
        '## 먼저 한눈에 비교한다',
        '| 방법 | 실행 위치 | 캐시 | 잘 맞는 곳 |\n| --- | --- | --- | --- |\n| 서버 컴포넌트에서 직접 fetch | 서버 | fetch 옵션과 라우트 설정 | 목록, 상세처럼 읽기 위주 화면 |\n| 라우트 핸들러 | 서버 | 핸들러별 설정 | 외부 클라이언트와 공유하는 API, 비밀 키 숨기기 |\n| 클라이언트의 TanStack Query | 브라우저 | 쿼리 캐시 | 입력에 따라 바뀌는 데이터, 쿠키가 필요한 데이터 |',
        '## 서버 컴포넌트에서 직접 fetch',
        '가장 단순하고 기본으로 고를 방법이다. 컴포넌트가 `async` 함수가 되고, 응답은 HTML 로 렌더되어 내려간다. `fetch(url, { next: { revalidate: 60 } })` 처럼 재검증 주기를 옵션으로 줄 수 있어서 목록 같은 읽기 위주 화면에 잘 맞는다. 클라이언트로 내려가는 자바스크립트가 없고, 검색 엔진이 완성된 HTML 을 그대로 읽는다는 점도 블로그에는 중요하다.',
        createCodeBlock(
            'tsx',
            `const PostList = async () => {
    const response = await fetch(API_URL + '/posts', { next: { revalidate: 60, tags: ['postList'] } })
    const { data } = await response.json()

    return (
        <ul>
            {data.map((post: Post) => (
                <li key={post.postId}>{post.title}</li>
            ))}
        </ul>
    )
}`,
        ),
        '데이터베이스를 직접 부르는 경우에는 fetch 가 아니라서 Next 가 자동으로 캐시하거나 중복을 제거하지 않는다. 같은 함수를 한 렌더 안에서 여러 번 부른다면 React 의 `cache` 로 감싸 요청 단위로 결과를 공유한다.',
        createCodeBlock(
            'ts',
            `import { cache } from 'react'\n\nexport const getPost = cache(async (postId: number) => db.query.posts.findFirst({ where: eq(posts.postId, postId) }))`,
        ),
        '## 라우트 핸들러를 거치기',
        '같은 데이터를 외부 클라이언트도 써야 하거나 비밀 키를 숨겨야 할 때 라우트 핸들러를 둔다. 서버 컴포넌트에서 자기 서버의 라우트 핸들러를 다시 fetch 하는 구성은 불필요한 한 번의 왕복이라, 공통 로직은 함수로 빼서 양쪽에서 직접 부르는 편이 낫다.',
        '> 서버 컴포넌트가 자기 서버의 API 를 HTTP 로 다시 부르고 있다면, 그 호출은 함수 호출로 바꿀 수 있다.',
        '실제로 초기에 목록 페이지가 같은 서버의 `/api/posts` 를 fetch 하고 있었는데, 배포 환경에서 자기 자신의 주소를 알아야 하는 문제와 이중 직렬화 비용이 함께 생겼다. 데이터 함수를 직접 부르도록 바꾸고 나서 두 문제가 모두 사라졌다.',
        '## 클라이언트에서 TanStack Query 로',
        '사용자 입력에 따라 계속 바뀌는 데이터나 쿠키가 필요한 데이터는 클라이언트에서 부른다. 이 경우 서버 렌더 결과에는 로딩 상태만 들어가므로, 검색 엔진에 보여야 하는 내용은 서버 쪽에 두어야 한다. 댓글처럼 로그인 여부에 따라 모양이 달라지는 영역이 대표적이다.',
        '## 워터폴을 피한다',
        '서버 컴포넌트에서 요청을 차례로 await 하면 앞 요청이 끝나야 다음 요청이 시작된다. 서로 의존하지 않는 요청은 Promise 를 먼저 만들어 두고 함께 기다려야 한다.',
        createCodeBlock(
            'tsx',
            `const ArticlePage = async ({ params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params
    const postPromise = getPost(Number(id))
    const neighborsPromise = getNeighbors(Number(id))

    const [post, neighbors] = await Promise.all([postPromise, neighborsPromise])

    return <PostDetail post={post} neighbors={neighbors} />
}`,
        ),
        '더 느린 부분이 있다면 `await` 하지 않고 Promise 를 그대로 자식에게 내려 Suspense 경계 안에서 읽게 한다. 글 본문은 먼저 보이고, 댓글이나 추천 글은 준비되는 대로 채워진다.',
        '## 클라이언트 쿼리에 서버의 초깃값을 넘긴다',
        '두 방법을 섞을 때 가장 흔한 실수는 서버에서 가져온 데이터를 버리고 클라이언트가 처음부터 다시 요청하는 것이다. 이러면 사용자는 완성된 HTML 을 받고도 곧바로 로딩 상태를 한 번 더 본다. 서버 컴포넌트가 가져온 값을 props 로 내려 쿼리의 초깃값으로 쓰면 첫 렌더에서는 요청이 일어나지 않고, 이후 재검증이나 사용자 동작에서만 서버를 다시 부른다.',
        createCodeBlock(
            'tsx',
            `'use client'

export const CommentSection = ({ postId, initialComments }: { postId: number; initialComments: Comment[] }) => {
    const { data } = useQuery({
        queryKey: ['comments', postId],
        queryFn: () => fetchComments(postId),
        initialData: initialComments,
        staleTime: 30_000,
    })

    return <CommentList comments={data} />
}`,
        ),
        '`staleTime` 을 함께 주지 않으면 초깃값이 곧바로 낡은 것으로 취급되어 마운트 직후 다시 요청한다. 서버에서 방금 가져온 데이터이므로 몇십 초 정도는 신선하다고 알려 주는 것이 맞다.',
        '## 쿠키를 읽으면 정적 렌더가 풀린다',
        '서버 컴포넌트에서 `cookies()` 나 `headers()` 를 부르면 그 라우트는 요청마다 새로 렌더하는 동적 라우트가 된다. 블로그 글 상세에서 로그인 여부를 확인하려고 서버에서 세션을 읽었더니, 글 내용은 전혀 바뀌지 않는데도 모든 요청이 서버를 거치게 되었다. 읽기 위주의 화면은 정적으로 두고, 로그인에 따라 달라지는 작은 영역만 클라이언트로 빼는 쪽이 비용이 적다.',
        '> 한 라우트에서 동적 함수를 한 번이라도 부르면 라우트 전체가 동적으로 바뀐다. 그 호출을 정말 서버에서 해야 하는지 먼저 묻는다.',
        '## 오류와 로딩은 파일로 나눈다',
        '서버에서 가져오다 실패하면 `error.tsx` 가 가장 가까운 경계에서 오류 화면을 보여 준다. 컴포넌트마다 try 와 catch 로 빈 화면을 처리하던 코드를 지울 수 있었다. 로딩도 비슷해서 `loading.tsx` 를 두면 같은 폴더의 페이지를 Suspense 로 감싼 것과 같다. 다만 한 페이지 안에서 일부만 느리다면 파일 하나로 페이지 전체를 가리지 말고 느린 컴포넌트만 Suspense 로 감싸는 것이 낫다.',
        createCodeBlock(
            'tsx',
            `const ArticlePage = async ({ params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params
    const post = await getPost(Number(id))

    return (
        <article>
            <PostBody post={post} />
            <Suspense fallback={<CommentSkeleton />}>
                <Comments postId={post.postId} />
            </Suspense>
        </article>
    )
}`,
        ),
        '## 처음 겪은 실수들',
        '- 자기 서버의 라우트 핸들러를 서버 컴포넌트에서 fetch 하고 있었다\n- 서로 무관한 요청을 차례로 await 해서 응답 시간이 합산되었다\n- 클라이언트 쿼리에 서버의 초깃값을 넘기지 않아 로딩이 두 번 보였다\n- 로그인 확인 때문에 정적일 수 있는 화면이 모두 동적으로 바뀌었다\n- 데이터베이스 함수를 `cache` 로 감싸지 않아 같은 쿼리가 한 렌더에 여러 번 나갔다',
        '## fetch 옵션이 하는 일',
        '서버 컴포넌트의 fetch 는 옵션 두 개로 캐시 동작이 정해진다. 처음에는 두 옵션이 비슷해 보여서 헷갈렸지만, 표로 나누어 보니 역할이 겹치지 않았다.',
        "| 옵션 | 뜻 | 쓰는 때 |\n| --- | --- | --- |\n| `cache: 'no-store'` | 매 요청마다 새로 가져온다 | 항상 최신이어야 하는 데이터 |\n| `next: { revalidate: 초 }` | 정해진 시간이 지나면 다음 요청 때 다시 만든다 | 자주 바뀌지 않는 목록 |\n| `next: { tags: [...] }` | 이름을 붙여 두고 나중에 한꺼번에 무효화한다 | 저장 시 즉시 갱신해야 할 때 |",
        '시간 기반 재검증과 태그 기반 무효화는 함께 쓸 수 있다. 평소에는 시간으로 알아서 갱신되고, 글을 저장하는 순간에는 태그로 바로 갱신하는 식이다. 두 가지를 모두 걸어 두면 한쪽이 실패해도 다른 쪽이 안전망이 된다.',
        '## 고르는 기준',
        '1. 처음 보이는 화면에 필요하고 로그인과 무관하다면 서버 컴포넌트에서 직접 가져온다\n2. 서버 밖의 클라이언트가 같은 데이터를 쓰거나 비밀 키가 필요하다면 라우트 핸들러를 만든다\n3. 사용자 동작에 따라 반복해서 바뀌거나 쿠키가 필요하다면 클라이언트 쿼리로 둔다\n4. 둘 이상을 섞을 때는 서버에서 가져온 초깃값을 클라이언트 쿼리에 넘겨 첫 렌더의 깜빡임을 없앤다',
        '## 라우트 핸들러가 정말 필요한 순간',
        '서버 컴포넌트가 늘어나면서 라우트 핸들러는 확실히 줄었다. 그래도 남겨 둔 곳이 몇 군데 있는데, 모두 화면이 아닌 외부와 맞닿는 지점이다. 로그인 콜백이나 웹훅처럼 다른 서비스가 우리 서버를 부르는 경우, RSS 와 사이트맵처럼 HTML 이 아닌 응답을 내려주는 경우, 그리고 브라우저의 폼이나 업로드가 직접 부르는 경우다. 이런 곳은 컴포넌트가 아니라 요청과 응답을 직접 다루는 코드가 맞다.',
        '반대로 화면에 쓸 데이터를 만들기 위해서만 존재하던 핸들러는 모두 지웠다. 목록 페이지가 부르던 `/api/posts` 가 대표적이다. 이 핸들러를 없애고 같은 함수를 서버 컴포넌트에서 직접 부르게 하자 요청 한 번과 직렬화 한 번이 줄었고, 오류가 났을 때 확인할 곳도 하나 줄었다.',
        '처음에 세 방법을 모두 써 보며 느낀 것은, 어느 쪽이 더 좋다기보다 데이터가 어디에서 쓰이느냐가 방법을 정한다는 점이다. 데이터가 쓰이는 자리를 먼저 보면 대부분 답이 정해진다.',
        '## 정리',
        '처음에는 모든 데이터를 클라이언트에서 부르던 습관이 남아 있어서 서버 컴포넌트를 쓰고도 로딩 스피너가 많았다. 읽기 위주의 화면을 서버로 옮기고 나서 첫 화면이 완성된 채로 도착하는 경험이 확실히 달라졌다. 클라이언트 쿼리는 정말 필요한 곳에만 남기는 것이 지금의 기준이다.',
    ),
    8: createPostBody(
        'Vercel 은 환경 변수를 Production, Preview, Development 세 범위로 나누어 저장한다. 프리뷰 배포가 프로덕션 데이터베이스를 건드리는 사고를 막으려면 범위별로 값을 다르게 두어야 하고, 클라이언트에 노출되는 변수는 따로 구분해서 관리해야 한다. 내가 쓰는 규칙과 자주 헷갈리는 지점을 정리한다. 값을 바꾼 뒤에 다시 배포해야 하는 이유와 접두사가 붙은 변수의 위험도 함께 짚어 두었다.',
        '## 범위마다 값을 다르게 둔다',
        '데이터베이스 주소와 외부 서비스 키는 Production 과 Preview 에 서로 다른 값을 넣는다. `vercel env pull` 로 Development 값을 받아 로컬 `.env` 파일로 만들 수 있고, 이 파일은 저장소에 올리지 않는다.',
        '| 범위 | 쓰이는 때 | 값의 성격 |\n| --- | --- | --- |\n| Production | 기본 브랜치 배포 | 실제 서비스 데이터 |\n| Preview | 다른 브랜치와 PR 배포 | 테스트용 데이터 |\n| Development | 로컬 개발 | 로컬이나 개발용 데이터 |',
        '## NEXT_PUBLIC_ 접두사의 의미',
        '`NEXT_PUBLIC_` 으로 시작하는 변수는 빌드 시점에 번들 안에 값이 그대로 박힌다. 배포 뒤에 대시보드에서 값을 바꿔도 다시 빌드하기 전에는 반영되지 않는다. 비밀 값에는 절대 이 접두사를 붙이지 않는다.',
        '## 값을 바꾼 뒤에는 다시 배포한다',
        '환경 변수를 수정해도 이미 만들어진 배포에는 적용되지 않는다. 변경 뒤에 새 배포를 만들어야 하고, 같은 커밋이라도 재배포하면 새 값으로 빌드된다. 값을 바꿨는데 화면이 그대로인 경우의 대부분은 재배포를 빼먹은 것이었다.',
    ),
    9: createPostBody(
        'Hono 는 Web 표준 Request 와 Response 위에서 동작하는 작은 웹 프레임워크라서 Bun, Node.js, Cloudflare Workers 어디서나 같은 코드로 돌아간다. 블로그 API 하나를 처음부터 만들어 보며 라우트 분리와 검증 미들웨어, 오류 응답을 한 모양으로 맞추는 방법까지 써 본 과정을 적는다. 여기에 환경마다 진입점을 나누는 방법도 덧붙여 둔다.',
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
        createCodeBlock(
            'ts',
            `posts.post('/', zValidator('json', postCreateSchema), async (c) => {
    const body = c.req.valid('json')

    return c.json({ success: true, data: await service.create(body) }, 201)
})`,
        ),
        '## 미들웨어는 순서가 곧 동작이다',
        'Hono 의 미들웨어는 등록한 순서대로 감싸진다. 로깅은 가장 바깥에, CORS 는 인증보다 앞에, 인증은 보호할 라우트보다 앞에 둔다. 순서를 잘못 잡으면 CORS 사전 요청이 인증에 막혀 401 로 돌아오는 식의 문제가 생긴다. 경로마다 다른 미들웨어가 필요하면 라우트 파일 안에서 `use` 로 붙여 영향 범위를 좁힌다.',
        '## 타입이 있는 클라이언트',
        'Hono 는 라우트 정의에서 타입을 내보내 `hc` 클라이언트가 그대로 쓰게 할 수 있다. 서버에서 `export type AppType = typeof app` 한 줄만 두면, 클라이언트에서 경로와 파라미터, 응답 타입을 자동완성으로 받는다. 이 블로그는 프론트와 API 를 나눈 저장소에 두어서 쓰지 않지만, 한 저장소에서 둘을 함께 관리한다면 꽤 매력적인 기능이다.',
        '## 오류는 한 곳에서 응답으로 바꾼다',
        '`app.onError` 에서 던져진 오류를 잡아 `success: false` 봉투로 바꿔 돌려주면 핸들러마다 try 와 catch 를 쓰지 않아도 된다. 검증 실패는 400, 인증 실패는 401 처럼 상태 코드는 오류 객체가 갖고 있게 한다.',
        '## 환경마다 다른 진입점',
        'Hono 는 같은 앱 객체를 여러 환경에 올릴 수 있어서 진입점만 환경에 맞게 따로 둔다. Bun 에서는 `Bun.serve` 에 앱의 `fetch` 를 넘기고, Cloudflare Workers 에서는 앱을 그대로 내보낸다. 테스트에서는 서버를 띄우지 않고 `app.request` 로 요청을 직접 보내 응답을 확인할 수 있어서 통합 테스트도 가볍다.',
        createCodeBlock(
            'ts',
            `const response = await app.request('/api/posts/1')

expect(response.status).toBe(200)
expect(await response.json()).toEqual({ success: true, data: { id: '1' } })`,
        ),
    ),
}
