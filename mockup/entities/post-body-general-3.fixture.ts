import { createCodeBlock, createPostBody } from '@entities/post-body.util'

export const GENERAL_POST_BODIES_3: Record<number, string> = {
    18: createPostBody(
        '상수를 모아 둔 표를 만들 때 `as const` 만 쓰면 값은 리터럴로 굳지만 모양 검증이 없고, 타입 표기만 쓰면 리터럴이 넓어진다. satisfies 와 as const 를 함께 쓰면 두 가지를 동시에 얻는다. 라우트와 상태 이름 표를 예로 들어 오타를 컴파일 단계에서 잡는 방법과, 키와 값의 유니온을 상수에서 바로 유도하는 방법을 정리한다. 키와 값의 유니온을 상수에서 바로 꺼내 쓰는 방법도 함께 다룬다.',
        '## as const 만 쓸 때의 허점',
        createCodeBlock(
            'ts',
            `const ROUTE = {
    HOME: '/',
    ARTICLE: '/article',
    LOG: '/lgo',
} as const`,
        ),
        '오타가 있어도 `as const` 는 아무 말도 하지 않는다. 모든 값이 문자열이어야 한다는 조건을 어디에도 적지 않았기 때문이다. 위 예제의 `/lgo` 는 링크를 눌러 404 를 만나기 전까지 아무도 모른다.',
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
        '## 타입 표기와 무엇이 다른가',
        '`const ROUTE: Record<string, string> = { ... }` 로 적으면 검증은 되지만 값의 타입이 `string` 으로 넓어져서 `Route` 유니온을 만들 수 없다. `satisfies` 는 검증만 하고 추론 결과는 건드리지 않는다. 그래서 키 이름의 오타도 `ROUTE.HOEM` 처럼 접근하는 순간 바로 오류가 된다.',
        '## 쓸 만한 자리',
        '- 라우트, 쿼리 키, 로컬스토리지 키처럼 문자열 상수를 모은 표\n- 상태 이름에서 라벨로 가는 매핑 객체: 모든 상태에 라벨이 있는지 `Record<Status, string>` 으로 확인한다\n- 설정 객체: 필요한 필드가 빠졌는지 검사하면서 리터럴 타입은 그대로 쓴다',
    ),
    19: createPostBody(
        '화면을 고치다 보면 의도하지 않은 곳이 바뀌는 일이 잦다. Playwright 로 주요 화면의 스크린샷을 폭과 테마별로 찍어 두고 비교하면 눈으로 놓치는 차이를 잡을 수 있다. 컨텍스트 옵션으로 폭과 다크 모드를 바꾸는 방법과 비교 기준, 그리고 스크린샷이 매번 조금씩 달라지는 문제를 다루는 요령을 정리한다. 화면이 매번 조금씩 달라져서 비교가 어려워지는 문제를 줄이는 방법도 함께 다룬다.',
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
        '## 매번 달라지는 부분을 고정한다',
        '날짜, 애니메이션, 지연 로딩 이미지는 같은 코드에서도 다른 화면을 만든다. 기준일을 상수로 고정하고, `animations: "disabled"` 옵션으로 전환 효과를 끄고, 이미지가 모두 불러와질 때까지 기다린 뒤 찍는다. 스크롤해야 불러와지는 이미지는 전체 페이지 촬영에서 스켈레톤으로 찍히므로, 필요한 화면은 먼저 끝까지 스크롤한다.',
        '| 변동 요인 | 고정하는 방법 |\n| --- | --- |\n| 현재 날짜 | 렌더에 쓰는 기준일을 상수로 둔다 |\n| 전환 효과 | `animations: "disabled"` |\n| 지연 로딩 이미지 | 끝까지 스크롤한 뒤 촬영한다 |\n| 폰트 로딩 | `document.fonts.ready` 를 기다린다 |',
    ),
    20: createPostBody(
        '서버에서 렌더한 날짜와 브라우저에서 다시 렌더한 날짜가 다르면 React 는 hydration mismatch 경고를 낸다. 글 작성일을 `new Date()` 로 포맷하던 코드가 서버와 브라우저의 시간대 차이 때문에 이 오류를 일으켰다. 원인을 찾고 해결한 과정과 비슷한 문제를 일으키는 다른 값들을 함께 정리한다. 비슷한 문제를 일으키는 다른 값들의 목록도 함께 만들어 두었다.',
        '## 증상: 콘솔에 뜬 경고',
        '로컬 개발 환경에서는 조용했고, 배포한 뒤 글 목록을 열자 콘솔에 텍스트 내용이 서버 렌더 결과와 일치하지 않는다는 경고가 떴다. 화면 자체는 정상으로 보였지만, 새벽 시간에 올린 글의 날짜만 하루 다르게 보이는 것을 발견하고 나서야 원인이 날짜 포맷이라는 확신이 들었다.',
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
        '## 날짜 말고도 조심할 것',
        '- `Math.random()` 과 `crypto.randomUUID()` 는 렌더마다 다른 값을 만든다. id 가 필요하면 `useId` 를 쓴다\n- `window` 나 `localStorage` 의 값을 렌더 중에 읽으면 서버에는 없는 값이라 달라진다\n- 숫자의 천 단위 구분 기호도 로캘에 따라 다르다. 로캘을 명시해서 포맷한다\n- 브라우저 확장이 DOM 에 요소를 끼워 넣는 경우는 코드로 막을 수 없다',
        '## 임시 방편은 마지막에',
        '`suppressHydrationWarning` 을 붙이면 경고는 사라지지만 원인은 그대로다. 시각 표시처럼 서버와 브라우저가 달라질 수밖에 없는 값에 한 요소에만 좁게 쓰는 용도로 남겨 두었고, 그 밖에는 값을 고정하는 방식으로 해결했다.',
        '## 목록에서 찾은 같은 오류',
        '날짜만 문제였다면 한 군데만 고치면 되었을 텐데, 글 목록의 상대 시간 표시 `3일 전` 도 같은 원인으로 어긋났다. 서버가 렌더한 시점과 브라우저가 하이드레이션하는 시점이 달라서 값이 바뀌었다. 상대 시간은 렌더할 때마다 값이 달라질 수 있는 대표적인 표시라서, 서버에서 기준 시각을 한 번 정해 props 로 내려 주고 두 환경이 같은 값으로 계산하도록 바꾸었다.',
        createCodeBlock(
            'tsx',
            `const ArticleListPage = async () => {
    const baseTime = Date.now()
    const posts = await getPostList()

    return <PostList posts={posts} baseTime={baseTime} />
}`,
        ),
        '서버 컴포넌트에서는 `Date.now()` 를 읽어도 괜찮다. 서버 컴포넌트의 렌더 결과가 곧바로 직렬화되어 클라이언트에 전달되므로, 클라이언트가 같은 값을 그대로 받아 쓰기 때문이다. 문제가 되는 것은 클라이언트에서도 렌더되는 컴포넌트가 스스로 현재 시각을 읽는 경우뿐이다.',
        '## 재현하는 방법',
        '시간대 문제는 개발 환경에서 재현하기 어렵다. 로컬에서는 서버와 브라우저가 같은 시간대를 쓰기 때문이다. 프로세스를 시작할 때 시간대 환경 변수를 다르게 주면 서버만 UTC 로 돌려 볼 수 있다.',
        createCodeBlock('bash', `TZ=UTC bun run dev`),
        '이렇게 서버의 시간대를 바꾼 상태에서 한국 시간대의 브라우저로 열면 배포 환경과 같은 불일치가 로컬에서도 나타난다. 고치기 전에 이 방법으로 먼저 재현하고, 고친 뒤에 사라지는지를 확인했다.',
        '## 자동으로 막는 방법',
        '같은 실수를 반복하지 않도록 렌더 중에 현재 시각이나 난수를 읽는 코드를 린트로 검사하는 방법도 고민했다. 규칙을 만들기에는 예외가 많아서, 대신 날짜를 다루는 함수를 한 모듈에 모아 두고 그 모듈만 시간대를 알도록 했다. 날짜 표시가 필요한 곳은 항상 그 모듈의 함수를 거치므로 실수할 지점이 하나로 줄어든다.',
        '## 정리해 둔 점검 목록',
        '하이드레이션 경고가 보이면 아래 순서로 원인을 좁힌다. 대부분 처음 세 가지 안에서 해결된다.',
        '1. 렌더 중에 현재 시각이나 난수를 읽는 코드가 있는지 찾는다\n2. 날짜나 숫자를 포맷하는 함수가 환경의 로캘이나 시간대를 쓰는지 확인한다\n3. `window` 나 `localStorage` 를 렌더 중에 읽는 코드가 있는지 찾는다\n4. 잘못 중첩된 HTML 이 있는지 확인한다. 문단 안의 `div` 처럼 브라우저가 구조를 고쳐 버리는 경우다\n5. 브라우저 확장이 요소를 끼워 넣지 않는지 시크릿 창에서 열어 본다',
        '## 정리',
        '기준 시각이 필요하면 서버에서 계산한 값을 props 로 내려 두 환경이 같은 값을 쓰게 한다. 렌더 함수는 같은 입력에 같은 출력을 내는 순수한 함수여야 한다는 오래된 원칙이, 하이드레이션에서는 문자 그대로의 요구 사항이 된다.',
    ),
    21: createPostBody(
        '블로그에 이미지를 올리는 흐름을 세 단계로 나누었다. 서버가 업로드 토큰을 발급하고, 브라우저가 파일을 업로드 서버로 직접 보내고, 서버가 처리 결과를 확정한다. 파일이 API 서버를 거치지 않으므로 메모리와 대역폭을 아낄 수 있고, 변환은 sharp 로 한 곳에서 처리한다. 각 단계가 무엇을 맡는지, 중간에 실패하면 어떻게 정리되는지를 코드와 함께 순서대로 정리한다.',
        '## 왜 세 단계로 나눴나',
        '처음에는 API 서버가 파일을 받아 변환하고 저장까지 한 번에 했다. 글에 넣을 사진이 몇 장만 되어도 요청 본문이 수십 메가바이트가 되어 서버리스 함수의 요청 크기 제한과 실행 시간에 걸렸다. 파일을 보내는 일과 데이터베이스에 기록하는 일을 서로 다른 서버에 맡기고, 둘 사이를 짧은 토큰으로 이어 보기로 했다.',
        '| 단계 | 주체 | 하는 일 |\n| --- | --- | --- |\n| 1. 준비 | API 서버 | 자산 ID 와 만료 시각이 담긴 업로드 토큰을 발급한다 |\n| 2. 업로드 | 브라우저와 업로드 서버 | 파일을 직접 보내고 변환해 R2 에 저장한다 |\n| 3. 확정 | 업로드 서버와 API 서버 | 저장 결과를 알리고 자산 행을 만든다 |',
        '## 1단계: 업로드 준비',
        '클라이언트가 준비 요청을 보내면 서버는 자산 ID 와 만료 시각이 있는 업로드 토큰을 만들어 돌려준다. 이 시점에는 데이터베이스에 자산 행이 없고, 토큰만 있으면 업로드를 시작할 수 있다. 토큰에는 서명을 붙여서 업로드 서버가 API 서버에 되묻지 않고도 유효한지 확인할 수 있게 했다.',
        createCodeBlock(
            'ts',
            `const UPLOAD_TOKEN_TTL_MS = 10 * 60 * 1000

export const createUploadToken = (secret: string, userId: string) => {
    const assetId = crypto.randomUUID()
    const expiresAt = Date.now() + UPLOAD_TOKEN_TTL_MS
    const payload = [assetId, userId, expiresAt].join('.')
    const signature = createHmac('sha256', secret).update(payload).digest('hex')

    return { assetId, expiresAt, token: payload + '.' + signature }
}`,
        ),
        '준비 요청에서 파일 크기와 MIME 타입을 함께 받아 먼저 검사한다. 허용하지 않는 형식이거나 10MB 를 넘으면 토큰을 발급하지 않으므로, 쓸모없는 업로드가 시작조차 되지 않는다.',
        '## 2단계: 직접 업로드와 변환',
        '브라우저가 토큰과 함께 파일을 업로드 서버로 보낸다. 업로드 서버는 sharp 로 이미지를 WebP 로 변환하고 크기를 읽은 뒤 R2 버킷에 `<자산 ID>.webp` 키로 저장한다. 10MB 가 넘는 파일은 클라이언트에서 먼저 막는다. 확장자나 클라이언트가 보낸 타입은 믿지 않고, 변환 과정에서 sharp 가 실제로 이미지를 해석할 수 있는지로 다시 걸러낸다.',
        createCodeBlock(
            'ts',
            `const MAX_IMAGE_WIDTH = 2000
const WEBP_QUALITY = 82

export const convertToWebp = async (input: Buffer) => {
    const { data, info } = await sharp(input)
        .rotate()
        .resize({ width: MAX_IMAGE_WIDTH, withoutEnlargement: true })
        .webp({ quality: WEBP_QUALITY })
        .toBuffer({ resolveWithObject: true })

    return { data, width: info.width, height: info.height, size: info.size }
}`,
        ),
        '`rotate()` 를 인자 없이 부르면 EXIF 방향 정보에 맞춰 이미지를 돌려 준다. 이 한 줄을 빼먹으면 휴대폰으로 찍은 세로 사진이 눕혀진 채 저장된다. `withoutEnlargement` 는 원본이 더 작을 때 억지로 키우지 않게 한다.',
        '저장은 R2 의 S3 호환 API 로 한다. 엔드포인트만 계정 주소로 바꾸고 리전은 `auto` 로 두면 된다.',
        createCodeBlock(
            'ts',
            `const client = new S3Client({
    region: 'auto',
    endpoint: R2_ENDPOINT,
    credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
})

await client.send(
    new PutObjectCommand({
        Bucket: R2_BUCKET,
        Key: assetId + '.webp',
        Body: data,
        ContentType: 'image/webp',
        CacheControl: 'public, max-age=31536000, immutable',
    }),
)`,
        ),
        '자산 ID 가 곧 파일 이름이라서 같은 키의 내용이 바뀌는 일이 없고, 그래서 `immutable` 캐시 헤더를 안전하게 붙일 수 있다. 이미지를 교체해야 하면 새 자산 ID 로 올린다.',
        '## 3단계: 완료 확정',
        '저장이 끝나면 업로드 서버가 API 서버에 완료를 알리고, 그때 자산 행이 생긴다. 중간에 실패한 업로드는 행이 남지 않으므로 목록에 깨진 항목이 보이지 않는다. 완료 알림에는 변환된 크기와 용량을 함께 담아 보내고, API 서버는 토큰의 서명과 만료를 다시 확인한 뒤에야 행을 만든다.',
        '## 실패했을 때',
        '- 1단계에서 실패하면 아무것도 만들어지지 않았으므로 정리할 것이 없다\n- 2단계에서 변환이 실패하면 저장하지 않고 오류를 돌려준다. 클라이언트는 같은 토큰으로 다시 시도할 수 있다\n- 저장은 됐는데 3단계가 실패하면 R2 에 행이 없는 파일이 남는다. 하루에 한 번 행과 파일 목록을 비교해 고아 파일을 지우는 작업을 따로 둔다',
        '## 아쉬운 점',
        '업로드가 끝나기 전에 사용자가 편집기를 닫으면 3단계에 닿지 못하는 경우가 있다. 지금은 고아 파일 정리로 버티고 있지만, 업로드 진행 중에는 화면을 떠나지 말라는 안내를 더 분명히 보여 줄 필요가 있다. 이미지가 여러 장일 때 병렬로 올리는 개수도 제한하고 있는데, 이 숫자는 더 측정해 본 뒤 조정할 생각이다.',
        '## 브라우저 쪽에서는 진행률을 보여 준다',
        '업로드는 시간이 걸리는 동작이라 진행 상황을 보여 주는 편이 좋다. `fetch` 는 업로드 진행률을 알려 주지 않아서 `XMLHttpRequest` 의 `upload.onprogress` 를 쓴다. 작은 래퍼 하나로 감싸 두면 화면 쪽에서는 퍼센트 값만 받는다.',
        createCodeBlock(
            'ts',
            `export const uploadFile = (url: string, token: string, file: File, onProgress: (ratio: number) => void) =>
    new Promise<void>((resolve, reject) => {
        const request = new XMLHttpRequest()
        const body = new FormData()

        body.append('token', token)
        body.append('file', file)

        request.upload.onprogress = (event) => onProgress(event.loaded / event.total)
        request.onload = () => (request.status < 300 ? resolve() : reject(new Error('업로드에 실패했습니다')))
        request.onerror = () => reject(new Error('네트워크 오류가 발생했습니다'))
        request.open('POST', url)
        request.send(body)
    })`,
        ),
        '여러 장을 올릴 때는 동시에 보내는 개수를 세 개로 제한했다. 한꺼번에 열 장을 보내면 각 요청이 느려져서 끝나는 시점이 전부 늦어지고, 하나가 실패해서 다시 보낼 때의 비용도 커진다.',
        '## 업로드 서버에서 확인하는 것',
        '업로드 서버는 외부에 열려 있으므로 받는 모든 값을 의심한다. 토큰은 서명과 만료를 확인하고, 파일은 크기와 실제 형식을 확인하고, 변환 결과의 크기도 한 번 더 제한한다. 아래 목록은 코드 리뷰 때 항상 점검하는 항목이다.',
        '- 토큰의 서명이 맞고 만료되지 않았는가\n- 한 토큰으로 두 번 업로드할 수 없는가: 완료 확정 때 자산 ID 의 중복을 막는다\n- 요청 본문의 크기를 읽기 전에 헤더로 먼저 제한하는가\n- 파일 이름을 저장 경로로 쓰지 않는가: 저장 키는 항상 서버가 만든 자산 ID 다\n- 변환에 실패한 파일은 저장하지 않는가',
        '## 변환하는 이유와 대가',
        '원본을 그대로 저장하지 않고 WebP 로 변환하는 이유는 전송량이다. 휴대폰으로 찍은 사진은 수 메가바이트이지만 폭 2000px 의 WebP 는 수백 킬로바이트로 줄어든다. 대신 원본이 사라지므로 나중에 더 높은 해상도가 필요해져도 되돌릴 수 없다. 블로그 본문 이미지는 이 정도로 충분하다고 판단했고, 원본이 꼭 필요한 이미지는 별도의 방식으로 올리기로 했다.',
        '| 선택 | 얻는 것 | 잃는 것 |\n| --- | --- | --- |\n| WebP 로 변환 저장 | 작은 용량, 빠른 로딩 | 원본 해상도 |\n| 원본 그대로 저장 | 원본 보존 | 큰 용량, 느린 로딩 |\n| 둘 다 저장 | 둘 다 가능 | 저장 비용 두 배 |',
        '## 편집기에서는 붙여넣기와 끌어놓기를 받는다',
        '글을 쓰는 화면에서는 파일 선택 버튼보다 클립보드 붙여넣기와 끌어놓기를 더 자주 쓴다. 편집 영역의 `paste` 와 `drop` 이벤트에서 이미지 파일을 골라 같은 업로드 흐름에 넘기고, 업로드가 끝나면 커서 위치에 마크다운 이미지 문법을 끼워 넣는다. 업로드 중에는 자리 표시 문구를 먼저 넣어 두어서, 여러 장을 올려도 순서가 섞이지 않는다.',
        '## 지워진 이미지는 어떻게 정리하나',
        '글에서 이미지를 지워도 저장소의 파일은 남는다. 나중에 같은 이미지를 다시 쓸 수도 있고, 다른 글이 같은 이미지를 가리킬 수도 있어서 글을 저장할 때 바로 지우지 않는다. 대신 주기적으로 어느 글에서도 참조하지 않는 자산을 찾아 한 달이 지난 것만 삭제한다. 행이 없는 파일과 참조가 없는 행은 서로 다른 작업으로 나누어 두었다.',
        createCodeBlock(
            'ts',
            `const findUnreferencedAssets = async () => {
    const assets = await db.select({ assetId: images.assetId }).from(images)
    const bodies = await db.select({ description: posts.description }).from(posts)
    const referenced = new Set(bodies.flatMap(({ description }) => [...description.matchAll(ASSET_ID_PATTERN)].map((match) => match[1])))

    return assets.filter(({ assetId }) => !referenced.has(assetId))
}`,
        ),
        '정규식으로 본문에서 자산 ID 를 찾는 방식은 단순하지만 충분히 정확하다. 자산 ID 가 UUID 라서 다른 문자열과 겹칠 가능성이 사실상 없다.',
        '## 업로드 서버를 따로 둔 비용',
        '서버가 둘이라는 것은 배포할 것이 둘이라는 뜻이기도 하다. 환경 변수와 시크릿도 두 곳에서 관리하고, 토큰을 서명하는 비밀 값은 두 서버가 같은 값을 알고 있어야 한다. 그 값이 한쪽에서만 바뀌면 모든 업로드가 서명 오류로 실패한다. 비밀 값을 바꿀 때는 두 서버를 같은 시간에 배포하도록 절차를 정해 두었다.',
        '## 나중에 해 볼 것',
        '- 업로드 직전에 같은 파일이 이미 있는지 해시로 확인해 중복 업로드를 줄인다\n- 큰 파일은 조각으로 나눠 올려 중간에 끊겨도 이어서 올린다\n- 변환 결과의 여러 크기를 미리 만들어 두고 이미지 최적화 요청을 줄인다',
        '업로드 흐름을 설계하면서 가장 오래 고민한 것은 사용자가 실패를 어떻게 경험하느냐였다. 어디서 실패했는지와 다시 시도하면 되는지를 짧은 문구로 알려 주는 것만으로도 불안이 크게 줄었다. 오류 문구는 단계별로 따로 만들었다.',
        '진행률 표시와 취소 버튼도 같은 이유로 넣었다. 업로드를 취소하면 요청을 중단하고 토큰을 버리는 것으로 끝나므로, 서버에서 정리할 것이 없다는 점이 토큰 방식의 또 다른 장점이다.',
        '## 사용자가 보는 오류 문구',
        '업로드에 실패했을 때 화면에 보이는 문구는 단계마다 다르게 두었다. 준비 단계의 실패는 파일 형식이나 크기를 안내하고, 전송 단계의 실패는 네트워크 상태를 확인하고 다시 시도하라고 안내한다. 확정 단계에서 실패하면 이미지는 올라갔지만 글에는 아직 쓸 수 없다는 점을 알리고 다시 확정하는 버튼을 보여 준다. 하나의 실패 문구로 뭉뚱그리면 사용자가 무엇을 해야 하는지 알 수 없다.',
        '| 실패한 단계 | 사용자에게 알리는 내용 | 가능한 행동 |\n| --- | --- | --- |\n| 준비 | 형식이나 크기가 맞지 않는다 | 다른 파일을 고른다 |\n| 전송 | 네트워크가 불안정하다 | 다시 시도한다 |\n| 변환 | 이미지를 읽을 수 없다 | 다른 파일을 고른다 |\n| 확정 | 업로드는 되었으나 등록하지 못했다 | 등록을 다시 시도한다 |',
        '이 표를 코드의 오류 종류와 일대일로 맞춰 두었다. 서버가 오류 코드를 돌려주고 클라이언트가 코드에 맞는 문구를 고르는 구조라서, 문구를 바꿀 때 서버를 건드리지 않는다.',
        '## 정리',
        '세 단계로 나눈 뒤 API 서버는 가벼운 JSON 요청만 받게 되었고, 무거운 변환은 업로드 서버 한 곳에 모였다. 토큰으로 두 서버를 느슨하게 이은 덕분에 한쪽을 바꿔도 다른 쪽을 건드리지 않는다. 대신 상태가 두 곳에 걸쳐 있으므로 실패 경로를 처음부터 설계에 넣어 두는 것이 중요하다.',
    ),
    22: createPostBody(
        '카드나 칸을 1px 선으로 나누는 격자를 만들다 보면 이웃한 칸의 테두리가 겹쳐 선이 2px 로 보이는 이중 선이 생긴다. 칸마다 테두리를 두는 대신 컨테이너 배경과 gap 으로 선을 만들면 이 문제가 사라진다. 두 가지 방법과 쓸 곳, 그리고 반응형으로 열 수가 바뀔 때 생기는 빈틈을 어떻게 메우는지 정리한다. 선이 어긋나지 않게 확인하는 방법도 마지막에 정리했다.',
        '## 증상: 선이 두 겹으로 보인다',
        '카드 세 개를 나란히 놓고 각각 `border` 를 주면 이웃한 두 카드의 테두리가 맞닿아 가운데 선만 2px 로 두꺼워진다. 가장자리 선은 1px 인데 사이의 선만 굵으니 한눈에 어색하다. `border-right` 를 마지막 칸만 빼는 식으로 고쳐 보았지만, 열 수가 바뀌는 반응형에서는 매번 조건을 다시 써야 했다.',
        '## gap-px 로 선을 만든다',
        createCodeBlock(
            'html',
            `<div class="grid gap-px bg-border md:grid-cols-3">\n    <section class="bg-card">...</section>\n    <section class="bg-card">...</section>\n    <section class="bg-card">...</section>\n</div>`,
        ),
        '컨테이너 배경이 칸 사이 1px 틈으로 비쳐 선이 된다. 칸 수가 열 수로 나누어 떨어지지 않아 마지막 줄에 빈 칸이 생기면 그 자리도 선 색으로 칠해지는 단점이 있다.',
        '## 빈 칸이 생기는 목록은 한쪽 테두리만',
        '카드 수가 정해져 있지 않은 목록은 컨테이너에 위쪽과 왼쪽 테두리만 주고, 각 칸에는 오른쪽과 아래쪽 테두리만 준다. 모든 선이 정확히 한 번씩만 그려지고, 마지막 줄이 비어도 빈 자리가 선 색으로 칠해지지 않는다.',
        createCodeBlock(
            'html',
            `<div class="grid border-t border-l md:grid-cols-3">\n    <article class="border-r border-b">...</article>\n    <article class="border-r border-b">...</article>\n</div>`,
        ),
        '## 어느 쪽을 고를까',
        '| 방법 | 장점 | 단점 |\n| --- | --- | --- |\n| `gap-px` 와 배경 | 선이 한 번만 그려지고 코드가 짧다 | 마지막 줄의 빈 자리가 선 색으로 칠해진다 |\n| 위와 왼쪽 + 오른쪽과 아래 | 개수가 가변이어도 빈 자리가 깨끗하다 | 바깥 테두리 규칙을 컨테이너와 칸이 나누어 갖는다 |',
        '칸 수가 고정된 격자에는 `gap-px`, 목록이나 카드 피드처럼 개수가 바뀌는 곳에는 한쪽 테두리 방식을 쓴다. 두 방법을 한 화면에 섞지 않는 것이 중요하다. 같은 화면에서 선의 굵기가 미세하게 다르게 보이는 원인이 되기 때문이다.',
        '## 확인할 것',
        '- 배율이 1이 아닌 화면에서도 선이 같은 굵기인지 본다. 브라우저 확대 125% 에서 두 방식 모두 한 줄로 보이는지 확인했다\n- 다크 모드에서 선 색이 배경과 너무 가깝지 않은지 본다\n- 열 수가 바뀌는 폭에서 선이 끊기거나 겹치지 않는지 폭을 천천히 줄이며 본다',
        '## 격자 안의 칸 높이를 맞춘다',
        '선으로 나뉜 칸의 높이가 서로 다르면 선이 어긋나 보이고 아래쪽 빈 공간이 눈에 거슬린다. 격자의 각 행에서 칸의 높이를 같게 맞추는 것은 기본 동작이라서, 격자 컨테이너를 쓰면 같은 줄의 칸은 자동으로 같은 높이가 된다. 칸 안의 내용이 짧은 쪽은 아래에 빈 공간이 남는데, 이 공간은 배경색이 그대로 보이게 두는 것이 자연스럽다. 억지로 내용을 늘리거나 세로 가운데로 맞추면 줄 사이의 정렬이 오히려 흐트러진다.',
        '## 한쪽 테두리 방식의 실수 하나',
        '컨테이너에 위쪽과 왼쪽 테두리를 주고 칸에 오른쪽과 아래쪽 테두리를 줄 때, 컨테이너에 둥근 모서리를 함께 쓰면 모서리 부분의 선이 어색하게 잘린다. 선이 있는 격자는 모서리를 직각으로 두는 것이 안전하다. 모서리를 둥글게 하려면 바깥 컨테이너가 테두리를 한 번에 그리고, 안쪽 칸은 사이의 선만 담당하도록 역할을 나누어야 한다.',
        createCodeBlock(
            'html',
            `<div class="overflow-hidden rounded-lg border">\n    <div class="grid gap-px bg-border md:grid-cols-3">\n        <section class="bg-card">...</section>\n    </div>\n</div>`,
        ),
        '바깥 컨테이너가 테두리와 둥근 모서리를 맡고 `overflow-hidden` 으로 안쪽을 잘라 준다. 안쪽 격자는 `gap-px` 로 선만 만들어서 두 방식의 장점을 합친다.',
        '## 확대 비율에서의 확인',
        '브라우저 확대가 100% 가 아닐 때 1px 선이 어떤 칸에서는 얇고 다른 칸에서는 굵게 보이는 일이 있다. 화면 픽셀 경계에 걸리는 소수점 위치 때문인데, 선이 굵게 보이는 쪽이 있어도 이중 선과는 구별된다. 확대 125%, 150% 에서 확인해 선이 끊기거나 두 겹이 되지 않으면 통과로 본다.',
        '선이 어긋나는 문제는 배치를 바꿀 때 가장 쉽게 다시 생긴다. 칸을 하나 추가하거나 열 수를 바꾼 날에는 화면 폭을 천천히 줄여 가며 이중 선이나 끊긴 선이 없는지 한 번 훑어본다.',
        '## 정리',
        '이중 선은 눈에 띄는 작은 결함이라서 한 번 보이면 계속 거슬린다. 선을 칸의 속성이 아니라 칸 사이의 공간으로 생각하면 문제가 구조적으로 사라진다. 이후로는 격자를 만들 때 먼저 선을 어느 요소가 그릴지부터 정한다.',
    ),
    23: createPostBody(
        '서버 함수를 단위 테스트하려면 먼저 입출력이 분명한 순수 함수로 로직을 분리해야 한다. 요청 객체나 데이터베이스에 묶인 코드는 테스트하기 어렵다. Vitest 로 필터와 정렬 로직을 테스트하면서 어떤 경계에서 코드를 나눴는지, 테스트 이름을 어떻게 지었는지를 적는다. 글 목록 정렬처럼 작은 규칙부터 테스트를 붙이면 부담이 거의 없다. 테스트에서 다루지 않는 것의 기준도 함께 정해 두었다.',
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
        '## 원본 배열을 바꾸지 않는지도 확인한다',
        '정렬 함수가 입력 배열을 그대로 정렬해 버리면 호출한 쪽의 데이터가 뜻하지 않게 바뀐다. 입력을 복사한 뒤 정렬하는 구현이 맞는지, 호출 전후의 원본 배열이 같은지를 테스트 하나로 고정해 두었다. 이런 실수는 눈으로는 잘 보이지 않지만 테스트로는 한 줄이면 잡힌다.',
        '## 테스트하지 않는 것',
        '- 데이터베이스 쿼리 자체는 단위 테스트하지 않고, 쿼리를 만드는 조건 객체만 검증한다\n- 프레임워크가 보장하는 동작은 다시 확인하지 않는다\n- 날짜는 기준일 상수를 받는 함수로 만들어 현재 시각에 의존하지 않게 한다',
        '테스트는 코드를 고치는 날의 안전망이 된다. 정렬 규칙을 바꿀 때 기존 동작이 유지되는지 한 번에 확인할 수 있어서, 작은 규칙도 테스트로 남겨 두면 다음 수정이 한결 가벼워진다.',
    ),
    24: createPostBody(
        'TanStack Query 의 쿼리 키를 문자열 배열로 여기저기 적으면 같은 키를 다르게 쓰는 실수가 생기고, 무효화할 때 어떤 키를 지워야 하는지 찾기 어렵다. queryOptions 로 키와 함수를 한 객체에 묶어 두면 호출하는 쪽은 객체만 받아 쓰면 된다. 블로그의 쿼리를 이 방식으로 정리하며 키 구조를 어떻게 잡았는지, 서버 프리페치와 무효화, 타입 추론이 어떻게 맞물리는지 순서대로 적는다.',
        '## 키를 손으로 적던 시절의 문제',
        '처음에는 훅 안에 `useQuery({ queryKey: ["post", id], queryFn })` 처럼 키를 바로 적었다. 글 상세를 쓰는 곳이 세 군데가 되자 한 군데에서는 `["post", id]`, 다른 곳에서는 `["posts", id]` 로 적혀 있었고, 캐시가 서로 공유되지 않아 같은 요청이 두 번 나갔다. 저장 뒤에 무효화하는 코드도 어떤 키가 맞는지 확신하기 어려워서 전부 지우는 식으로 쓰게 되었다.',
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
        '`useQuery(postQueryOptions(1))` 처럼 호출하면 `data` 의 타입이 `queryFn` 의 반환에서 유도된다. `queryClient.getQueryData(postQueryOptions(1).queryKey)` 도 같은 타입으로 읽힌다. 키를 바꿀 때 수정할 곳은 팩토리 한 줄이다. 타입을 따로 적지 않으니 응답 모양이 바뀌었을 때 호출하는 곳마다 컴파일 오류가 나서 고칠 곳이 바로 드러난다.',
        '## 서버에서 미리 채워 둔다',
        '같은 옵션 객체를 서버 컴포넌트에서도 그대로 쓸 수 있다. 서버에서 `prefetchQuery` 로 캐시를 채우고 `HydrationBoundary` 로 내려 주면 클라이언트의 `useQuery` 는 처음부터 데이터를 갖고 시작한다. 키와 함수가 한 객체에 묶여 있어서 서버와 클라이언트가 어긋날 수가 없다.',
        createCodeBlock(
            'tsx',
            `const ArticlePage = async ({ params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params
    const queryClient = new QueryClient()

    await queryClient.prefetchQuery(postQueryOptions(Number(id)))

    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <PostDetail postId={Number(id)} />
        </HydrationBoundary>
    )
}`,
        ),
        '서버에서는 요청마다 새 `QueryClient` 를 만들어야 한다. 모듈 최상단에 하나만 만들어 두면 서로 다른 방문자의 캐시가 섞인다. 클라이언트에는 앱 전체에서 하나를 공유하고, 서버에서는 요청마다 버리는 것이 기본이다.',
        '## 키의 계층으로 무효화한다',
        '키를 `[도메인, 하위 정보]` 순서로 짜 두면 앞부분만으로 한꺼번에 무효화할 수 있다. 글을 저장하면 `["postList"]` 로 시작하는 모든 페이지 캐시를 지우고, 같은 글의 상세 키만 따로 지운다.',
        createCodeBlock(
            'ts',
            `await queryClient.invalidateQueries({ queryKey: ['postList'] })
await queryClient.invalidateQueries({ queryKey: QUERY_KEY.POST(postId) })`,
        ),
        '`invalidateQueries` 는 키의 앞부분이 일치하는 모든 쿼리를 대상으로 하므로, 키의 첫 요소를 도메인 이름으로 통일해 두면 이런 일괄 처리가 자연스러워진다.',
        '## 한눈에 보는 역할',
        '| 요소 | 맡은 일 |\n| --- | --- |\n| `QUERY_KEY` | 키의 모양을 한 곳에서 정한다 |\n| `queryOptions` 팩토리 | 키와 가져오는 함수를 한 객체로 묶는다 |\n| `useQuery`, `useSuspenseQuery` | 컴포넌트에서 옵션을 받아 쓴다 |\n| `prefetchQuery` | 서버에서 같은 옵션으로 캐시를 채운다 |\n| `invalidateQueries` | 키의 앞부분으로 무효화한다 |',
        '## 만들면서 정한 규칙',
        '- 키는 항상 배열이고, 첫 요소는 도메인 이름이다\n- 인자가 있는 키는 함수로 만들고 `as const` 로 고정한다\n- 쿼리 옵션은 훅 안에 인라인으로 적지 않고 팩토리로만 만든다\n- 컴포넌트는 키를 직접 다루지 않는다. 필요하면 옵션 객체의 `queryKey` 를 읽는다',
        '## 주의할 점',
        '팩토리에 인자가 많아지면 키에 들어가는 값과 `queryFn` 이 쓰는 값이 어긋나기 쉽다. `queryFn` 이 쓰는 값은 반드시 키에도 들어 있어야 한다. 키에 없는 값으로 요청을 보내면 값이 바뀌어도 캐시가 갱신되지 않는다. 린트 플러그인이 이런 누락을 잡아 주므로 켜 두는 것을 권한다.',
        '## 뮤테이션 뒤에는 무효화로 끝낸다',
        '글을 저장하는 뮤테이션은 성공하면 관련 쿼리를 무효화하는 것으로 끝난다. 캐시를 손으로 고치는 `setQueryData` 는 서버가 계산하는 값, 예컨대 수정 시각이나 글 번호가 있는 응답에서는 어긋나기 쉬워서 쓰지 않는다. 무효화하면 서버에서 다시 가져오므로 항상 서버가 말하는 값이 화면에 남는다.',
        createCodeBlock(
            'ts',
            `export const useSavePost = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: savePost,
        onSuccess: (postId) => {
            queryClient.invalidateQueries({ queryKey: ['postList'] })
            queryClient.invalidateQueries({ queryKey: QUERY_KEY.POST(postId) })
            toast.success('글이 저장되었습니다')
        },
        onError: () => toast.error('글 저장에 실패했습니다'),
    })
}`,
        ),
        '무효화 대상 키도 팩토리에서 가져온다. 키를 문자열로 새로 적는 순간 이 구조의 장점이 사라지므로, 같은 파일 안에서도 팩토리를 거치도록 했다.',
        '## useSuspenseQuery 와 함께 쓰기',
        '같은 옵션 객체를 `useSuspenseQuery` 에도 그대로 넘길 수 있다. 이 훅은 데이터가 준비될 때까지 Suspense 경계에 맡기므로 `data` 가 항상 정의되어 있다. `isPending` 분기와 옵셔널 체이닝이 없어져서 컴포넌트가 데이터가 있는 상태만 다루게 된다. 서버에서 프리페치한 쿼리라면 경계의 폴백이 한 번도 보이지 않는다.',
        '| 훅 | 데이터가 없을 때 | `data` 의 타입 |\n| --- | --- | --- |\n| `useQuery` | `isPending` 이 참이고 `data` 는 `undefined` | 정의되지 않을 수 있다 |\n| `useSuspenseQuery` | Suspense 경계의 폴백을 보여 준다 | 항상 정의되어 있다 |',
        '## 옵션을 덮어쓸 때',
        '팩토리가 돌려준 옵션에 호출하는 쪽에서 몇 가지를 덧붙이고 싶을 때가 있다. 스프레드로 합치면 된다. `useQuery({ ...postQueryOptions(id), enabled: isReady })` 처럼 쓰면 키와 함수는 그대로 두고 활성 조건만 바꾼다. 다만 `queryKey` 나 `queryFn` 을 덮어쓰기 시작하면 팩토리의 의미가 없어지므로, 그런 요구가 생기면 팩토리 쪽에 인자를 추가한다.',
        '## 키 구조를 바꾸게 된 사건',
        '처음에는 키를 `["post", id]` 하나로만 쓰다가 글 목록 페이지가 생기면서 `["postList", page]` 를 추가했다. 그런데 글을 저장한 뒤에 목록은 갱신되고 상세는 낡은 채로 남는 일이 있었다. 두 키의 첫 요소가 달라서 한 번의 무효화로 묶이지 않았고, 한쪽만 지우는 코드가 있었기 때문이다. 이 일을 계기로 키를 한 파일에 모으고, 도메인별 계층으로 설계하기 시작했다.',
        '## 파일 구성',
        '- `entities/post.query.ts`: 글 도메인의 쿼리 옵션 팩토리와 훅을 둔다\n- `entities/query-key.constant.ts`: 모든 도메인의 키 팩토리를 모은다\n- `entities/post.api.ts`: 서버와 통신하는 함수만 두고 쿼리 라이브러리는 모른다',
        '통신 함수와 쿼리 옵션을 나누어 두면 통신 함수는 서버 컴포넌트에서도 그대로 부를 수 있다. 쿼리 옵션은 클라이언트와 서버 프리페치 모두에서 재사용한다.',
        '## 팩토리를 테스트하는 방법',
        '팩토리는 순수 함수라서 테스트가 쉽다. 같은 인자에 같은 키를 돌려주는지, 인자가 다르면 키도 다른지만 확인하면 된다. 키가 안정적이라는 사실은 캐시가 올바르게 공유된다는 사실과 같다.',
        createCodeBlock(
            'ts',
            `it('같은 글 번호는 같은 키를 만든다', () => {
    expect(postQueryOptions(1).queryKey).toEqual(postQueryOptions(1).queryKey)
    expect(postQueryOptions(1).queryKey).not.toEqual(postQueryOptions(2).queryKey)
})`,
        ),
        '이 테스트는 사소해 보이지만, 키에 객체를 넣다가 순서가 달라져 캐시가 갈라지는 실수를 막아 준다. 팩토리가 생기면 이런 작은 보호막을 만들기 쉬워진다.',
        '쿼리 개수가 늘어날수록 이 구조의 가치는 더 커진다. 어떤 데이터가 어떤 키로 캐시되는지가 코드 한곳에 문서처럼 남아 있기 때문에, 새로 합류한 사람도 키 파일 하나만 읽으면 캐시의 구조를 이해할 수 있다.',
        '팩토리의 인자 이름도 신경 써서 정했다. 글 번호는 항상 `postId` 로, 페이지는 항상 `page` 로 적어 키의 모양이 읽는 사람에게 바로 전달되게 했다. 이름이 일관되면 검색으로 사용처를 찾을 때도 누락이 없다.',
        '옵션 객체에 `staleTime` 을 도메인별로 한 번만 정해 두는 것도 팩토리의 쓸모다. 글 상세는 몇 분, 댓글은 몇십 초처럼 데이터 성격에 맞는 신선도를 호출하는 쪽에서 매번 적지 않아도 된다.',
        '## 정리',
        '키를 중앙에서 관리하는 일이 처음에는 과한 구조처럼 보였다. 하지만 쿼리가 열 개를 넘어가자, 키와 함수가 한 곳에 있다는 사실만으로 읽는 시간이 크게 줄었다. 서버 프리페치까지 같은 객체로 해결되는 점이 가장 만족스럽다.',
    ),
    25: createPostBody(
        '블로그 API 를 만들면서 라우트에 쿼리를 직접 쓰다 보니 한 파일이 검증, 권한, 데이터베이스 접근을 모두 하고 있었다. Route, Service, DB 세 계층으로 나누고 각 계층이 아는 것을 줄이자 테스트와 수정이 눈에 띄게 쉬워졌다. 각 계층이 맡는 일과 경계에서 주고받는 타입, 팩토리 함수로 의존을 넣는 방법을 코드와 함께 순서대로 정리한다. 오류가 계층을 넘어 올라가는 방식도 다룬다.',
        '## 한 파일이 모든 걸 알던 시절',
        '초기의 글 목록 라우트는 쿼리 문자열을 읽고, 관리자인지 확인하고, 조건에 맞게 SQL 조건을 만들고, 결과를 응답 모양으로 바꾸는 일을 모두 한 함수에서 했다. 공개 글만 보여 준다는 규칙을 바꾸려면 라우트와 데이터베이스 코드를 함께 읽어야 했고, 테스트를 쓰려면 실제 데이터베이스가 필요했다.',
        '## 계층마다 아는 것이 다르다',
        'Route 는 요청을 검증하고 오류를 응답으로 바꾸는 일만 한다. Service 는 공개 글만 보여 주는 규칙 같은 도메인 로직을 갖고, DB 계층은 Drizzle 쿼리만 쓴다. 위 계층은 아래 계층의 인터페이스만 알고 구현은 모른다.',
        '| 계층 | 아는 것 | 모르는 것 |\n| --- | --- | --- |\n| Route | 요청 모양, 검증 규칙, 상태 코드 | 쿼리 조건, 테이블 구조 |\n| Service | 도메인 규칙, 권한에 따른 분기 | HTTP, SQL |\n| DB | 테이블과 쿼리 | 누가 요청했는지, 어떤 규칙인지 |',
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
        '공개 글만 보여 준다는 규칙이 이 한 줄에 들어 있다. 관리자가 아니면 조건을 덮어써서 비공개 글이 결과에 섞일 수 없게 했다. 이 규칙을 읽거나 바꿀 때 보아야 할 파일이 하나뿐이다.',
        '## 의존은 함수 인자로 넣는다',
        '서비스가 데이터베이스를 직접 import 하지 않고 팩토리 인자로 받는다. 테스트에서는 가짜 DB 객체를 넘기면 되고, 운영 코드에서는 한 곳에서 실제 구현을 조립한다.',
        createCodeBlock(
            'ts',
            `const createPostDb = (db: Database): PostDb => ({
    findMany: ({ page, size, isPublished, isHide }) =>
        db
            .select()
            .from(posts)
            .where(and(isPublished === undefined ? undefined : eq(posts.isPublished, isPublished), isHide === undefined ? undefined : eq(posts.isHide, isHide)))
            .orderBy(desc(posts.createdAt))
            .limit(size)
            .offset((page - 1) * size),
})

export const postService = createPostService(createPostDb(db))`,
        ),
        '`and` 에 `undefined` 를 넘기면 그 조건이 무시된다는 점을 활용해, 조건이 있을 때만 where 에 반영했다. 조건 조합이 늘어나도 분기문을 중첩하지 않아도 된다.',
        '## Route 는 얇게 둔다',
        createCodeBlock(
            'ts',
            `posts.get('/', zValidator('query', postListQuerySchema), async (c) => {
    const query = c.req.valid('query')
    const isAdmin = c.get('session')?.user.role === 'admin'

    return c.json({ success: true, data: await postService.list(query, isAdmin) })
})`,
        ),
        '라우트에는 도메인 규칙이 없다. 검증된 입력을 서비스에 넘기고 결과를 봉투에 담는 일만 한다. 서비스가 던진 오류는 에러 핸들러가 한 곳에서 응답으로 바꾼다.',
        '## 테스트가 쉬워진 부분',
        '서비스는 가짜 DB 하나만 있으면 테스트할 수 있다. 관리자가 아닐 때 조건이 덮어써지는지, 관리자일 때는 조건이 그대로 전달되는지를 데이터베이스 없이 확인한다.',
        createCodeBlock(
            'ts',
            `it('관리자가 아니면 비공개 글을 조건에서 제외한다', async () => {
    const findMany = vi.fn().mockResolvedValue([])
    const service = createPostService({ findMany })

    await service.list({ page: 1, size: 10 }, false)

    expect(findMany).toHaveBeenCalledWith({ page: 1, size: 10, isPublished: true, isHide: false })
})`,
        ),
        '## 나누면서 겪은 어색함',
        '- 계층이 셋이라 간단한 조회에도 파일이 세 개 생긴다. 지나치게 작은 도메인은 서비스를 건너뛰고 싶어진다\n- 서비스가 DB 타입을 그대로 돌려주면 계층이 새어 나간다. 응답 모양으로 바꾸는 위치를 정해 두어야 한다\n- 팩토리로 조립하는 파일이 따로 필요하다. 한 곳에서만 `createPostDb` 를 부른다는 규칙을 지켜야 한다',
        '## 오류는 계층을 넘어 올라간다',
        '아래 계층에서 일어난 문제를 위 계층이 이해할 수 있는 오류로 바꾸어 올리는 것도 설계의 일부다. DB 계층은 데이터베이스의 오류를 그대로 던지고, 서비스는 도메인의 의미를 가진 오류로 바꾸고, 라우트는 그 오류를 상태 코드로 바꾼다. 같은 글을 찾지 못했을 때 DB 는 빈 결과를 돌려주고, 서비스는 글을 찾을 수 없다는 오류를 던지고, 라우트는 404 로 응답하는 식이다.',
        createCodeBlock(
            'ts',
            `export const createPostService = (db: PostDb) => ({
    get: async (postId: number, isAdmin: boolean) => {
        const post = await db.findById(postId)

        if (!post || (!isAdmin && !post.isPublished)) throw createAppError('NOT_FOUND', '글을 찾을 수 없습니다')

        return post
    },
})`,
        ),
        '비공개 글을 관리자가 아닌 사람이 요청했을 때도 같은 오류를 던지는 점이 중요하다. 글이 있지만 볼 수 없다는 사실을 알려 주면 비공개 글의 존재 여부가 새어 나간다.',
        '## 공통 처리는 감싸는 함수에',
        '모든 핸들러가 같은 오류 변환과 인증 확인을 하므로, 이를 감싸는 고차 함수로 만들었다. `withErrorHandling` 은 던져진 오류를 응답으로 바꾸고, `withAuth` 는 세션이 없으면 요청을 막는다. 핸들러 본문은 정상 경로만 쓰게 되어 한눈에 읽힌다. 새 라우트를 만들 때 이 두 함수를 빠뜨리는 실수를 막으려고, 라우트 생성 함수 안에서 기본으로 적용되게 했다.',
        '## 계층을 나누는 비용',
        '계층을 하나 더 두면 파일이 늘고 타입이 늘어난다. 간단한 조회에도 세 파일을 오가야 해서 처음에는 번거로웠다. 하지만 도메인이 커질수록 한 파일이 커지는 것보다 파일이 여러 개로 나뉜 편이 변경 범위를 좁혀 준다. 작은 도메인에서는 서비스가 거의 그대로 DB 를 부르는 얇은 전달자가 되기도 하는데, 그 정도의 중복은 일관성의 대가로 받아들였다.',
        '| 변경 요청 | 열어야 하는 파일 |\n| --- | --- |\n| 공개 글의 노출 규칙 변경 | 서비스 |\n| 목록에 새 정렬 조건 추가 | 라우트의 검증 스키마, 서비스, DB |\n| 응답 필드 추가 | 라우트나 서비스의 응답 변환 |\n| 테이블 컬럼 추가 | 스키마와 DB |',
        '또 하나의 이득은 코드 리뷰였다. 변경이 한 계층 안에 머물러 있으면 리뷰하는 사람은 그 계층의 책임만 확인하면 된다. 서비스를 고치는 변경에 SQL 이 끼어 있다면 계층이 새어 나간 것이므로 리뷰에서 바로 짚을 수 있다.',
        '경계가 분명하면 새 사람이 코드를 읽는 순서도 정해진다. 라우트에서 시작해 서비스로 내려가고 필요할 때만 DB 계층을 열어 보면 된다. 도메인 규칙은 서비스 하나에 모여 있으므로 대부분의 질문은 서비스 파일에서 답이 나온다.',
        '## 정리',
        '계층을 나눈 가장 큰 이득은 규칙이 있는 곳을 안다는 것이다. 공개 범위 규칙은 서비스에, 쿼리 모양은 DB 에, 응답 형식은 라우트에 있다. 새 요구 사항이 들어오면 어느 파일을 열어야 하는지 고민하지 않는다.',
    ),
    26: createPostBody(
        'React 19 의 use 는 Promise 를 읽고, 준비되지 않았으면 가장 가까운 Suspense 경계의 폴백을 보여 준다. 컴포넌트마다 로딩 상태를 직접 관리하던 코드가 줄지만, Promise 를 렌더 안에서 새로 만들면 무한히 다시 요청하는 함정이 있다. 댓글 영역을 예로 들어 서버에서 Promise 를 내려 주는 구성과 경계를 나누는 기준, 오류 처리까지 정리한다.',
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
        '`Comments` 는 로딩 상태를 전혀 모른다. Promise 가 준비될 때까지 렌더가 멈추고, 경계가 대신 폴백을 보여 준다. `isLoading` 분기와 스켈레톤 조건이 컴포넌트에서 사라진다.',
        '## Promise 는 렌더 밖에서 만든다',
        '클라이언트 컴포넌트 안에서 `use(fetchComments())` 처럼 부르면 렌더마다 새 Promise 가 만들어져 끝나지 않는다. 서버 컴포넌트에서 Promise 를 만들어 prop 으로 내려 주거나, 캐시되는 데이터 라이브러리를 거쳐야 한다.',
        createCodeBlock(
            'tsx',
            `const ArticlePage = async ({ params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params
    const post = await getPost(Number(id))
    const commentsPromise = getComments(post.postId)

    return (
        <>
            <PostBody post={post} />
            <CommentSection commentsPromise={commentsPromise} />
        </>
    )
}`,
        ),
        '글 본문은 `await` 로 기다리고, 댓글은 Promise 를 기다리지 않은 채 내려 준다. 본문이 먼저 도착해 화면에 보이고, 댓글은 준비되는 대로 스켈레톤을 대체한다.',
        '## 오류는 경계 밖에서 받는다',
        'Promise 가 거부되면 `use` 가 그 오류를 던지고, 가장 가까운 오류 경계가 받는다. Suspense 와 오류 경계를 같은 자리에 쌍으로 두면 로딩과 실패가 같은 영역에 머문다. 댓글을 불러오지 못해도 글 본문은 멀쩡히 읽을 수 있어야 하므로 경계를 댓글 영역에 한정했다.',
        '## 경계를 나누는 기준',
        '- 느린 데이터와 빠른 데이터는 서로 다른 경계에 둔다\n- 실패해도 나머지 화면이 쓸모 있는 영역을 독립된 경계로 묶는다\n- 경계를 너무 잘게 쪼개면 스켈레톤이 연달아 나타나며 화면이 어수선해진다',
        '## 로딩 화면은 모양을 맞춘다',
        '폴백으로 쓰는 스켈레톤은 실제 내용과 같은 높이와 간격을 가져야 한다. 폴백이 훨씬 작으면 내용이 도착하는 순간 아래 요소들이 갑자기 밀려 내려가서 화면이 흔들린다. 댓글 영역의 스켈레톤은 댓글 세 개 분량의 높이로 만들었고, 내용이 더 적게 오더라도 크게 어색하지 않은 선에서 맞췄다.',
        '## 클라이언트에서 Promise 를 만들어야 할 때',
        '사용자의 동작에 따라 새로 요청해야 한다면 렌더 중에 Promise 를 만들 수 없으므로 이벤트 핸들러에서 만들어 상태에 저장하고, 그 상태를 `use` 로 읽는다. 다만 이런 경우에는 요청과 상태를 직접 관리하는 것보다 쿼리 라이브러리를 쓰는 편이 대개 더 간단하다. `use` 는 이미 만들어진 Promise 를 읽는 도구라는 점을 기억하면 헷갈리지 않는다.',
        createCodeBlock(
            'tsx',
            `const SearchResult = () => {
    const [resultPromise, setResultPromise] = useState<Promise<Post[]> | null>(null)

    const handleSearch = (keyword: string) => setResultPromise(searchPosts(keyword))

    return (
        <>
            <SearchInput onSearch={handleSearch} />
            {resultPromise && (
                <Suspense fallback={<ResultSkeleton />}>
                    <ResultList resultPromise={resultPromise} />
                </Suspense>
            )}
        </>
    )
}`,
        ),
        '## 서버에서 시작한 Promise 의 이점',
        '서버 컴포넌트에서 Promise 를 시작하고 클라이언트로 내려 주면, 요청이 서버에서 먼저 시작되므로 브라우저가 코드를 받고 실행하기를 기다리지 않는다. 클라이언트에서 요청을 시작하면 자바스크립트가 로드된 뒤에야 요청이 나가서 그만큼 늦다. 댓글 영역처럼 첫 화면에 필요한 비동기 데이터는 서버에서 시작하는 것이 유리했다.',
        '## 경계를 바꾸는 순간 생기는 일',
        '데이터가 이미 준비된 상태에서 경계 안의 컴포넌트가 다시 렌더되면 폴백이 보이지 않는다. 반대로 새 Promise 가 전달되면 경계가 다시 폴백을 보여 준다. 화면 전환을 부드럽게 하고 싶을 때는 `startTransition` 으로 갱신을 감싸서, 새 데이터가 준비될 때까지 이전 화면을 유지하게 할 수 있다. 입력에 따라 목록이 바뀌는 화면에서는 이 방법이 깜빡임을 줄여 주었다.',
        '## 정리',
        '`use` 와 Suspense 의 조합은 로딩과 오류 처리를 컴포넌트에서 분리해 준다는 점이 가장 좋았다. 컴포넌트는 데이터가 있는 상태만 생각하고, 경계가 나머지를 맡는다. 다만 Promise 를 어디서 만드는지를 항상 의식해야 한다는 규칙 하나는 꼭 기억해야 한다.',
        '## 정리',
        '`use` 는 상태 관리를 줄이는 도구이지 요청을 만드는 도구가 아니다. Promise 를 어디서 만드는지만 정해 두면, 나머지는 경계가 알아서 처리한다.',
    ),
}
