import { createCodeBlock, createPostBody } from '@entities/post-body.util'

export const LONG_POST_BODY = createPostBody(
    '글 상세 페이지를 30일 ISR 로 캐시하고 있었다. 그런데 댓글 기능을 서버로 옮기면서 `cookies()` 를 읽는 `fetch` 한 줄이 들어갔고, 그날 이후 **모든 글 요청이 서버에서 새로 렌더**되었다. 코드에는 `revalidate` 설정이 그대로 남아 있었는데도 말이다. 원인을 찾는 데 하루, 고치는 데 반나절이 걸렸고 그 사이 방문자는 매번 서버가 처음부터 만든 페이지를 받았다.',
    '# 요약',
    '> 요청 정보(쿠키, 헤더)를 읽는 순간 그 라우트는 정적으로 만들 수 없다. `revalidate` 는 정적 결과를 언제 갱신할지 정할 뿐, 동적 라우트를 정적으로 되돌려 주지 않는다.',
    '이 글은 무엇이 캐시를 꺼뜨렸는지 찾은 과정, 쿠키가 필요한 일만 클라이언트로 옮겨 ISR 을 되살린 방법, 그리고 같은 일이 다시 생기지 않도록 확인하는 순서를 적은 기록이다. *왜 그렇게 되는지* 를 이해하면 해결책은 오히려 단순하다.',
    '## 증상: 빌드 표에서 정적 표시가 사라졌다',
    '배포 후 며칠이 지나 응답 시간이 눈에 띄게 늘었다. 프리뷰에서는 느낌이 없었는데 운영에서만 첫 바이트가 길어졌고, 호스팅 대시보드의 캐시 적중 항목이 0 에 붙어 있었다. 빌드 로그의 라우트 표를 열어 보니 원인은 바로 보였다.',
    '![빌드 라우트 표의 변경 전후. 변경 전에는 글 상세가 동적 표시로 바뀌어 있고, 변경 후에는 정적 경로가 다시 나열된다 {height:360}](/fixtures/post/build-output-diff.svg)',
    '댓글을 서버로 옮기기 전에는 `/article/[id]` 가 정적 경로 목록과 함께 나왔다. 옮긴 뒤에는 경로 목록이 사라지고 동적 표시만 남았다.',
    '### 라우트 표 읽기',
    '빌드가 끝나면 Next.js 는 라우트마다 기호를 붙인 표를 출력한다. 이 표만 읽을 줄 알아도 캐시 문제의 절반은 배포 전에 잡힌다.',
    '| 기호 | 이름 | 렌더 시점 | 캐시 | 이 블로그의 예 |\n| --- | --- | --- | --- | --- |\n| `○` | Static | 빌드 때 | 항상 | 홈, 글 목록 |\n| `●` | SSG | 빌드 때 + 갱신 | ISR 주기마다 | 글 상세(정상일 때) |\n| `ƒ` | Dynamic | 요청마다 | 없음 | 로그, 글쓰기, 글 상세(사고 후) |',
    '처음에는 호스팅 쪽 문제를 의심했다. 리전 설정, 함수 실행 시간, 이미지 최적화 설정을 차례로 확인했지만 달라진 것이 없었다. 마지막으로 배포 직전과 직후의 빌드 로그를 나란히 놓고 비교하자 라우트 표의 기호가 다르다는 것이 보였다. 로그부터 비교할 것, 이번 일의 교훈은 이 한 줄이다.',
    '## 원인: cookies() 는 요청에 묶여 있다',
    '쿠키가 필요했던 이유부터 짚어야 한다. 댓글 API 는 비밀 댓글을 작성자 본인과 관리자에게만 보여 준다. 그래서 서버가 API 를 부를 때 방문자의 쿠키를 그대로 넘겨야 했고, 그 코드는 이렇게 생겼다.',
    createCodeBlock(
        'ts',
        `const getComments = async (postId: number) => {
    const cookieStore = await cookies()

    const response = await fetch(API_URL + '/comments?postId=' + postId, {
        headers: { cookie: cookieStore.toString() },
    })

    return response.json()
}`,
    ),
    '쿠키는 요청마다 다르다. 그러니 이 함수를 부르는 페이지는 빌드 시점에 한 번 만들어 두고 재사용할 수 없다. Next.js 는 이 사실을 `cookies()` 를 읽는 순간 감지해서 라우트 전체를 동적으로 분류한다. 함수 하나가 아니라 **그 함수를 호출하는 라우트 전체** 가 대상이라는 점이 핵심이다.',
    '응답 본문은 다음과 같은 모양이다. 같은 글, 같은 시각이라도 누가 요청했느냐에 따라 `comment` 필드가 비어 있을 수 있다.',
    createCodeBlock(
        'json',
        `{
    "comments": [
        { "commentId": 5, "userName": "김하늘", "comment": "ISR 이 꺼졌다는 것을 빌드 로그 어디에서 확인하셨나요?", "isHide": false },
        { "commentId": 6, "userName": "이도윤", "comment": "", "isHide": true }
    ]
}`,
    ),
    '### 어떤 호출이 라우트를 동적으로 만드는가',
    '쿠키만 문제는 아니다. 라우트를 동적으로 바꾸는 요인을 정리해 두면 비슷한 실수를 미리 피할 수 있다.',
    "- 요청 정보를 읽는 API\n    - `cookies()` 와 `headers()`\n        - 둘 다 Next.js 16 에서는 `await` 가 필요한 비동기 함수다\n        - 호출하는 순간 해당 라우트는 동적 렌더로 분류된다\n    - `searchParams` 를 읽는 페이지\n        - 값을 기다리는 순간 동적 렌더로 바뀐다\n- 캐시 정책을 직접 바꾸는 옵션\n    - `export const dynamic = 'force-dynamic'`\n    - `fetch(url, { cache: 'no-store' })`\n        - 명시하지 않은 `fetch` 는 15 부터 기본으로 캐시되지 않는다. 배경은 [Next.js 15 에서 fetch 캐시 기본값이 바뀐 이유](/article/27) 에 적어 두었다",
    '## 해결: 쿠키가 필요한 일을 클라이언트로 옮긴다',
    '방향은 둘 중 하나였다. 하나는 댓글까지 포함해 페이지를 계속 동적으로 두는 것이고, 다른 하나는 쿠키가 필요한 부분만 떼어 내 나머지를 정적으로 되돌리는 것이다. ~~댓글을 서버에서 렌더하되 쿠키만 따로 넘기는 방법~~ 은 결국 같은 동적 라우트로 이어지므로 후보에서 바로 빠졌다.',
    '![쿠키를 읽을 때는 모든 요청이 서버까지 가지만, 클라이언트로 옮기면 CDN 이 응답한다](/fixtures/post/cookies-isr-lanes.svg)',
    '### 본문은 서버에서 ISR 로',
    '글 본문은 누가 읽어도 같다. 따라서 페이지 컴포넌트는 쿠키를 전혀 읽지 않고, 갱신 주기만 선언한다. 목록 갱신 방법은 [ISR 과 revalidatePath 로 글 목록 갱신하기](/article/14) 와 같다.',
    createCodeBlock(
        'tsx',
        `import { notFound } from 'next/navigation'

import { getPost, getPostIds } from '@entities/post.api'
import { CommentSection } from '@widgets/comment/comment-section.client'
import { PostBody } from '@widgets/post/post-body'

export const revalidate = 2592000

export const generateStaticParams = async () => {
    const ids = await getPostIds()

    return ids.map((id) => ({ id: String(id) }))
}

type PageProps = { params: Promise<{ id: string }> }

export const generateMetadata = async ({ params }: PageProps) => {
    const { id } = await params
    const detail = await getPost(id)

    if (!detail) return {}

    return { title: detail.post.title, description: detail.post.excerpt }
}

const Page = async ({ params }: PageProps) => {
    const { id } = await params
    const detail = await getPost(id)

    if (!detail) notFound()

    return (
        <article>
            <PostBody post={detail.post} />
            <CommentSection postId={detail.post.postId} isCommentOpen={detail.post.isComment} />
        </article>
    )
}

export default Page`,
    ),
    '빌드 때 만들어 둘 글 id 목록은 `generateStaticParams` 가 돌려준다. 목록에 없는 새 글은 처음 요청될 때 만들어져 캐시되므로 글을 새로 올릴 때마다 다시 빌드할 필요가 없다. 본문 페이지가 쿠키를 읽지 않는다는 전제만 지켜지면 이 모든 동작이 그대로 유지된다.',
    '`revalidate` 는 정적으로 읽을 수 있는 숫자 리터럴이어야 한다. 처음에는 가독성을 위해 `60 * 60 * 24 * 30` 처럼 곱셈으로 적고 싶었지만, 빌드가 값을 읽지 못할 수 있어 초 단위 숫자를 그대로 썼다.',
    '### 댓글은 브라우저가 직접 가져온다',
    '댓글 목록은 `CommentSection` 클라이언트 컴포넌트가 마운트된 뒤 TanStack Query 로 불러온다. 브라우저가 같은 출처의 API 를 부르므로 쿠키는 자동으로 실려 가고, 서버는 쿠키를 읽을 일이 없다. 대가도 있다. 댓글은 본문보다 조금 늦게 나타나므로 **자리 표시용 스켈레톤** 이 필요하고, 검색 엔진에는 노출되지 않는다.',
    '옮길 때 주의할 점이 하나 더 있다. 로그인 상태가 바뀌면 같은 글의 댓글 목록도 달라지므로 쿼리 키에 로그인한 사용자를 포함해야 하고, 로그아웃 직후에 남아 있던 비밀 댓글이 화면에 보이지 않도록 캐시를 비워야 한다. 서버 렌더에서는 요청마다 새로 계산되어 신경 쓸 필요가 없던 부분이다.',
    '독자 한 분이 검색 노출이 걱정되지 않느냐고 물으셨는데, 본문과 제목은 여전히 서버에서 렌더되므로 영향이 크지 않다고 답했다. 댓글은 검색으로 들어오는 이유가 아니기 때문이다.',
    '## 무효화 흐름 다시 확인하기',
    '정적으로 되돌린 뒤에는 글을 저장할 때 해당 경로가 제대로 무효화되는지 봐야 한다. 서버 액션이 `revalidatePath` 로 상세 경로를 무효화하면 다음 요청에서 새로 만들어진다. 아래 명령으로 응답 헤더를 확인한다.',
    createCodeBlock(
        'bash',
        `bun run build

curl -sS -o /dev/null -D - -H 'Accept: text/html' -H 'User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36' 'https://blog.example.com/article/41?utm_source=newsletter&utm_medium=email&utm_campaign=weekly-digest' | grep -i -E '^(x-vercel-cache|cache-control|age):'

# x-vercel-cache: HIT
# cache-control: public, max-age=0, must-revalidate
# age: 3127`,
    ),
    '프리뷰와 운영은 캐시 저장소가 따로라서 프리뷰에서 `HIT` 가 나와도 운영의 첫 요청은 `MISS` 일 수 있다. 헤더는 반드시 운영 주소로 한 번 더 확인한다. 첫 요청은 `MISS` 나 `STALE` 이고 두 번째부터 `HIT` 이 나와야 정상이다. 저장 직후에는 한 번 `MISS` 가 나왔다가 다시 `HIT` 으로 돌아오는지 본다. 이 흐름이 확인되면 같은 문제를 배포 전에 잡을 수 있도록 점검 목록을 만들어 둔다.',
    '## 정리와 점검 목록',
    '- [x] 빌드 라우트 표에서 `/article/[id]` 가 정적 경로 목록과 함께 나온다\n- [x] 로그인 직후에도 댓글 목록이 본문과 별개로 갱신된다\n- [x] 비밀 댓글이 서버 렌더 결과에 섞여 들어가지 않는다\n- [ ] Cache Components 로 옮길 때 같은 구조가 유지되는지 확인한다\n- [ ] 프리뷰 배포에서 캐시 헤더를 자동으로 검사한다',
    '남은 일은 둘이다. 아직 쓰지 않는 Cache Components 에서는 요청 정보를 읽는 부분을 경계로 나눠 같은 구조를 만들 수 있을 것 같은데, 실제로 옮길 때 다시 확인하려고 한다. 공식 설명은 [Next.js ISR 가이드](https://nextjs.org/docs/app/guides/incremental-static-regeneration) 에 있다.',
)
