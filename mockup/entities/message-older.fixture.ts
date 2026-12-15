import { createMessageRecord, type MessageSeed } from '@entities/message.fixture'

export const OLDER_MESSAGE_SEEDS: readonly MessageSeed[] = [
    {
        sequence: 1,
        body: '오늘부터 개발자로 출근했다.\n첫 출근, 첫 커밋은 오타 하나 고친 것.\n회사 저장소가 생각보다 커서 로컬에 띄우는 데만 반나절이 걸렸다.',
        createdAt: '2023-04-01T03:00:00.000Z',
    },
    {
        sequence: 2,
        body: '블로그 만들 준비. 도메인은 샀고, 스택을 정하는 중이다.',
        createdAt: '2023-04-19T12:30:00.000Z',
    },
    {
        sequence: 3,
        body: 'Next.js 13 의 app 디렉터리로 첫 화면을 띄웠다.\n아직 실험 기능이라는 경고가 뜨지만 서버 컴포넌트가 기본이라는 방향이 마음에 든다.',
        createdAt: '2023-05-03T10:15:00.000Z',
        imageNames: ['log-11'],
    },
    {
        sequence: 4,
        body: '첫 글을 올렸다. 아무도 안 읽겠지만 내가 읽으니 됐다.',
        createdAt: '2023-05-07T03:40:00.000Z',
    },
    {
        sequence: 5,
        body: '입사 석 달 정리.\n- 코드 리뷰에서 가장 많이 들은 말: 이 변수 이름이 뭘 뜻하나요\n- 가장 많이 검색한 것: TypeScript 유틸리티 타입\n- 가장 후회한 것: 테스트 없이 리팩토링한 날\n- 가장 잘한 것: 막히면 15분 안에 물어보기\n- 아직 어려운 것: 상태를 어디에 둘지 정하는 일\n- 다음 목표: 서버 상태와 클라이언트 상태를 구분해서 생각하기\n- 그리고 일찍 자기\n\n적어 놓고 보니 마지막이 제일 중요하다.',
        createdAt: '2023-07-03T14:05:00.000Z',
    },
    {
        sequence: 6,
        body: '장마라서 퇴근길에 우산이 뒤집혔다. 오늘의 가장 큰 사고.',
        createdAt: '2023-08-21T09:00:00.000Z',
    },
    {
        sequence: 7,
        body: '댓글 기능을 붙이는 중.\n익명 댓글은 받지 않기로 했다. 로그인 후에만 쓸 수 있게 하는 쪽이 관리하기 편하다.',
        createdAt: '2023-09-30T11:45:00.000Z',
    },
    {
        sequence: 8,
        body: '한글 입력에서 Enter 를 누르면 마지막 글자가 두 번 들어간다.\n조합 중인지 확인하는 isComposing 으로 막았는데 브라우저마다 이벤트 순서가 달라서 둘 다 확인해야 한다.\n자세한 건 글로 정리하겠다.',
        createdAt: '2023-11-12T05:20:00.000Z',
        imageNames: ['log-12', 'log-13'],
    },
    {
        sequence: 9,
        body: '올해 마무리.\n\n글 12편, 로그 몇 개, 그리고 블로그를 세 번 갈아엎었다.\n내년에는 갈아엎는 횟수를 줄이고 글 수를 늘리자.',
        createdAt: '2023-12-31T14:00:00.000Z',
    },
    {
        sequence: 10,
        body: '설 연휴에 밀린 글 초안을 정리했다. 쓰다 만 글이 일곱 개 쌓여 있었다.',
        createdAt: '2024-02-10T08:35:00.000Z',
    },
    {
        sequence: 11,
        body: 'Server Components 와 Suspense 를 같이 쓰는 방식은 이 발표가 가장 정리가 잘 되어 있었다.\nhttps://react.dev/blog/2023/03/22/react-labs-what-we-have-been-working-on-march-2023\n읽고 나서야 내가 쓰던 패턴이 왜 느렸는지 알았다.',
        createdAt: '2024-03-26T13:10:00.000Z',
    },
    {
        sequence: 12,
        body: '점심 먹고 산책하다가 오래 막혔던 타입 문제의 답이 떠올랐다. 걷기는 최고의 디버거다.',
        createdAt: '2024-05-18T03:25:00.000Z',
    },
    {
        sequence: 13,
        body: 'Zod 스키마를 한 곳에 두고 타입은 z.infer 로 뽑으니 DTO 타입이 절반으로 줄었다.',
        createdAt: '2024-07-02T10:50:00.000Z',
    },
    {
        sequence: 14,
        body: 'Drizzle 스키마를 다시 그려 봤다.\n글, 카테고리, 태그, 댓글의 관계를 한 장에 놓고 보니 중간 테이블이 빠진 곳이 바로 보였다.',
        createdAt: '2024-08-27T12:00:00.000Z',
        imageNames: ['log-14'],
    },
    {
        sequence: 15,
        body: 'TanStack Query v5 로 올리는 중. 바뀐 점은 이 문서가 가장 정확했다.\nhttps://tanstack.com/query/latest/docs/framework/react/guides/migrating-to-v5\n옵션 객체 하나로 통일된 것만으로도 코드가 읽기 쉬워졌다.',
        createdAt: '2024-10-09T06:30:00.000Z',
    },
    {
        sequence: 16,
        body: '새벽에 배포하다가 환경 변수 하나를 빠뜨려서 프리뷰만 죽었다. 운영이 아니라 다행이다.',
        createdAt: '2024-11-30T15:10:00.000Z',
    },
    {
        sequence: 17,
        body: '올해의 목표.\n1. 글은 한 달에 두 편\n2. 테스트는 기능과 같이 쓰기\n3. 로그는 부담 없이 짧게',
        createdAt: '2025-01-21T04:40:00.000Z',
    },
    {
        sequence: 18,
        body: '이미지 업로드를 만들면서 정리한 순서.\n1. 서버에 업로드 준비를 요청하고 서명된 주소를 받는다\n2. 브라우저가 파일을 스토리지에 직접 올린다\n3. 서버에 완료를 알리면 서버가 파일을 검증하고 변환한다\n서버가 파일을 중계하지 않으니 함수 실행 시간과 크기 제한에서 벗어난다.\n대신 완료를 알리지 않은 파일이 남을 수 있어서 정리 작업이 필요하다.\n10MB 가 넘는 파일은 업로드 전에 브라우저에서 먼저 막는다.\n실패하면 입력해 둔 글이 사라지지 않게 하는 것도 잊지 말 것.',
        createdAt: '2025-03-15T09:55:00.000Z',
    },
    {
        sequence: 19,
        body: '링크 미리보기용 이미지는 1200x630 이 무난하다. 그냥 외워 두자.',
        createdAt: '2025-05-29T11:20:00.000Z',
    },
    {
        sequence: 20,
        body: '캐시를 손보고 측정한 결과 메모.\n점수와 네트워크 요청 순서, 적중률을 같이 보니 어디서 시간이 새는지가 보인다.',
        createdAt: '2025-08-04T07:05:00.000Z',
        imageNames: ['log-15', 'log-16', 'log-17'],
    },
    {
        sequence: 21,
        body: '추석 연휴 시작. 노트북은 두고 간다고 했는데 가방에 들어 있다.',
        createdAt: '2025-10-17T13:35:00.000Z',
    },
    {
        sequence: 22,
        body: 'React Compiler 를 켜고 useMemo 를 지웠다.\n지운 줄 수보다 지우면서 마음이 가벼워진 게 더 크다.',
        createdAt: '2026-02-06T02:15:00.000Z',
    },
    {
        sequence: 23,
        body: 'Server Action 을 쓸 때는 권한 확인을 가장 먼저.\n화면에서 숨기는 것은 보안이 아니다.',
        createdAt: '2026-06-22T10:40:00.000Z',
    },
]

export const OLDER_MESSAGE_FIXTURES = OLDER_MESSAGE_SEEDS.map(createMessageRecord)
