# 12. b-hub 구현 조사 (읽기 전용)

> 작성일 2026-12-16. 대상 `/Users/hyunseokbyun/development/b-hub`, 브랜치 `feat/mail-account-order` @ `c947155` = `origin/dev` @ `c947155`(두 ref 동일, 작업 트리 깨끗). 02 문서가 다룬 내용(엔드포인트 표, 봉투, 현재 한계)은 반복하지 않고 구현에 필요한 수준으로 보완한다.
> 근거 표기: 경로 접두 `HUB` = b-hub 루트, `BB` = bblog 루트. 줄 번호는 위 커밋 기준이다. 확인하지 못한 것은 `미확인`으로 적었다. b-hub 파일은 하나도 고치지 않았고, `bunx tsc --noEmit` 과 `bun test` 두 명령만 실행했다.
> 문서와 코드가 다른 곳: `HUB/docs/testing.md:3` 의 테스트 건수(3427)는 낡았고(실측 3577), `HUB/docs/reference/consumer-contracts.md` 의 썸네일 절은 "views +1" 이라 적었으나 코드는 `getByIdWithoutView` 를 쓴다(`HUB/route/blog/thumbnail.ts:92`). 코드를 기준으로 썼다.

---

## 0. 핵심 결론 (구현자용)

| #   | 결론                                                                                                                                                                                                                                                                                                                                                    | 근거                                                                |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| 1   | b-hub 는 `dto → service → compose → route → route/index.ts → 에러 3파일 → 테스트 → 문서` 순서로 쌓는다. blog 엔드포인트 하나를 더하는 데 보통 7~9개 파일이 바뀐다(1.2절 표).                                                                                                                                                                            | `HUB/docs/guidelines/add-endpoint.md` §1                            |
| 2   | 기준선: `bunx tsc --noEmit` 오류 0, `bun test` 3577 pass / 0 fail / 253 파일(30.4초). 이 숫자가 "작업 전 정상"이다.                                                                                                                                                                                                                                     | 8절                                                                 |
| 3   | **`datetime` 컬럼은 drizzle 이 UTC 문자열로 쓰고 읽는다**(프로세스 시간대와 무관). 예약 발행 비교는 반드시 JS `Date` 파라미터(`lte(posts.publishedAt, new Date())`)로 하고 SQL `NOW()` 는 쓰지 않는다. DB 서버의 `time_zone` 이 UTC 인지는 미확인이다.                                                                                                  | `HUB/node_modules/drizzle-orm/mysql-core/columns/datetime.js:29-34` |
| 4   | 공개 판정은 한 곳에 모여 있지 않다. 라우트(`route/blog/post.ts:31`)가 쿼리 필터를 덮어쓰고, 서비스(`service/domain/blog/post.ts:84`)가 JS 로 한 번 더 거르며, 썸네일 · 댓글 · admin SSR 은 아예 거르지 않는다. 예약 발행은 이 지점 전부를 고쳐야 새지 않는다(5.2절 표 14곳). 하나의 `createPublicPostCondition(now)` 헬퍼로 모으는 것을 권한다.         | 5.2절                                                               |
| 5   | 임시저장은 `posts` 에 컬럼 몇 개 + 1:1 작업본 테이블 `post_drafts` 를 권한다. 이유: 조회수 증가 UPDATE 가 같은 행을 계속 건드리므로 자동 저장을 같은 행에 섞지 않는 편이 낫다. 비공개 글(초안 · 예약)은 `posts` 본행을 제자리에서 고친다.                                                                                                               | 4.1절                                                               |
| 6   | `db:push` 는 추가형(nullable 컬럼, 새 테이블, 인덱스 추가)만 쓰면 파괴적이지 않다. `categoryId` 를 NULL 허용으로 바꾸는 것도 완화 방향이다. 단 drizzle-kit 이 만드는 실제 DDL 은 `db:generate` 로 눈으로 확인해야 하고(이 조사에서는 실행하지 못해 미확인), 실 DB 반영은 사용자 TTY 에서만 한다.                                                        | 3절                                                                 |
| 7   | Vercel cron 은 `vercel.json` 에 4개가 있고 인증은 `UPLOAD_SERVER_SECRET` 대조(`verifyCronAuth`)다. HANDOFF 에는 "사용자가 크론 비활성화 중"이라 적혀 있다(2026-09-07 기준, 지금도 그런지 미확인). 예약 발행은 **시각 비교로 공개를 판정**하므로 cron 이 없어도 새지 않고 나타난다. cron 은 bblog 캐시 무효화 용도로만 선택한다.                         | 4.2절                                                               |
| 8   | b-hub 에서 bblog 로 나가는 호출은 지금 없다(Discord 웹훅 외 아웃바운드 선례 없음). bblog 의 기존 무효화 라우트 2개는 브라우저 세션(`getServerSession`)을 요구하므로 b-hub 가 부를 수 없다. 새 비밀 토큰 라우트(bblog)와 환경변수 2개(b-hub)가 필요하다.                                                                                                 | 4.2절                                                               |
| 9   | `compose/blog.ts`(605줄)를 쪼갠 선례는 없다. 규칙이 막지는 않지만(`compose/mail.ts` 는 1080줄 단일 파일) 새 관례를 만들게 되므로 첫 구현은 단일 파일 유지 + 기능별 순차 작업을 권한다. 충돌 없이 나누는 방법은 2절.                                                                                                                                     | 2절                                                                 |
| 10  | 코드에서 새로 발견한 결함: ① 사용자 프로필 공개 응답에 `email` 포함, ② 메시지 이미지 정렬이 `imageId`(UUID) 순, ③ 썸네일 응답이 `immutable` 30일이라 제목을 고쳐도 URL 이 같아 오래된 이미지가 남음, ④ 썸네일 폰트가 Noto Sans KR `korean` 서브셋 한 파일만 읽음(라틴 글리프 누락 가능, 미확인), ⑤ 댓글 목록과 썸네일이 글의 공개 여부를 확인하지 않음. | 5.5절                                                               |

---

## 1. 변경 절차와 파일 위치

### 1.1 순서(아래에서 위로)

출처: `HUB/docs/guidelines/add-endpoint.md` §1~§10, `HUB/docs/index.md` 읽기 순서, `HUB/docs/guidelines/db-schema-change.md`.

| 단계 | 위치                                                          | 규칙                                                                                                                                                                                                                                                                                                                            | blog 정본 예                         |
| ---- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| 0    | `HUB/docs/PROCESS.md`                                         | 체크리스트를 먼저 만든다(AGENTS.md 작업 방식 1). 이 레포는 "작업 중 PROCESS.md 갱신"을 요구하지만, 이 조사 문서 작성 워크플로에서는 건드리지 않았다.                                                                                                                                                                            | —                                    |
| 1    | `db/schema.ts`                                                | 스키마 변경이 있으면 가장 먼저. 3절 참조                                                                                                                                                                                                                                                                                        | `posts` `:126-144`                   |
| 2    | `lib/error-code.ts` · `lib/error-message.ts` · `lib/error.ts` | 새 실패 케이스가 있으면 3파일 **동시**(`ERROR_MESSAGE: Record<ErrorCode,string>` 이 전수 대응을 강제하므로 하나라도 빠지면 tsc 오류). `STATUS_MAP` 에 상태 코드(`lib/error.ts:35-39` 가 `BLOG_*`). 현재 `BLOG_*` 5종: `POST_NOT_FOUND` · `COMMENT_NOT_FOUND` · `CATEGORY_NOT_FOUND` · `IMAGE_TOO_LARGE` · `IMAGE_INVALID_TYPE`. | `lib/error-code.ts:25-29`            |
| 3    | `dto/blog/*.ts`                                               | Zod 스키마만. 쿼리는 `z.coerce`, 타입은 `z.infer` 로만 유도. 시각 입력은 `z.iso.datetime()`(`dto/common.ts:23`, `dto/calendar-event.ts:8`) 또는 `z.coerce.date()`(`dto/calendar-event.ts:23`, `dto/mail/message.ts:41`) 선례가 있다.                                                                                            | `dto/blog/post.ts`                   |
| 4    | `service/domain/blog/*.ts`                                    | `create*Service(deps)` 팩토리 + `*ServiceDb` 타입(동작 단위 메서드). HTTP · Drizzle 를 모른다. "없음"은 `null` 반환. 타입은 `ReturnType<typeof createXService>`.                                                                                                                                                                | `service/domain/blog/post.ts:19-114` |
| 5    | `compose/blog.ts`                                             | `*ServiceDb` 의 Drizzle 인라인 구현. 쓰기는 `db.transaction`, 키 회수는 `$returningId()`, LIKE 는 `escapeLikePattern`(`lib/sql-utils.ts`). 반환 객체에 평탄 키로 노출(`compose/blog.ts:596-604`). 새 인자가 필요하면 `compose/types.ts:19-22` 의 `ComposeBlogArgs` 와 `compose/index.ts:23` 호출부.                             | `compose/blog.ts:16-163`             |
| 6    | `route/blog/*.ts`                                             | `describeRoute` + `validator` + `withErrorHandling`, 응답은 `successResponse`/`paginatedResponse`. 인증은 5.4절. Zod 검증 실패는 봉투가 아닌 `{ data, error: issues[], success:false }` 400(`HUB/docs/reference/consumer-contracts.md:329`)이고 상태 코드는 유지해야 한다.                                                      | `route/blog/post.ts`                 |
| 7    | `route/index.ts`                                              | 새 팩토리는 `stub()`/`stubFn()` 으로 감싸 `router.route(...)`(`route/index.ts:134-192`). 기존 팩토리에 메서드만 더하면 배선은 그대로.                                                                                                                                                                                           | `route/index.ts:134-140`             |
| 8    | `tests/**`                                                    | 소스 미러. 7절                                                                                                                                                                                                                                                                                                                  | 7절                                  |
| 9    | `docs/**`                                                     | 1.3절                                                                                                                                                                                                                                                                                                                           | 1.3절                                |
| 10   | 검증                                                          | `bunx tsc --noEmit` → `bun test <경로>` → `bunx prettier --check <변경 파일>`. prettier 는 로컬 미설치라 `bunx`(`HUB/docs/quality-assurance/pre-merge-checklist.md` §0). 규칙: printWidth 150, 4칸, 세미콜론 없음, 작은따옴표.                                                                                                  | —                                    |

### 1.2 "엔드포인트 하나를 더할 때 바뀌는 파일" 예 — `GET /api/blog/posts/:id` 가 이전 · 다음 글을 돌려주도록 확장하는 경우(API-05)

| 파일                                                                                                      | 변경                                                                                                                            |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `dto/blog/post.ts`                                                                                        | `AdjacentPost` 응답 스키마(필요 시)                                                                                             |
| `service/domain/blog/post.ts`                                                                             | `PostServiceDb` 에 `getAdjacentPosts` 추가, `getById` 가 `{ post, prev, next }` 조립(`:81-87`)                                  |
| `compose/blog.ts`                                                                                         | `getAdjacentPosts` 쿼리 2개(`:69-94` 옆)                                                                                        |
| `route/blog/post.ts`                                                                                      | 응답에 `prev`·`next` 추가(`:60`)                                                                                                |
| `route/index.ts`                                                                                          | 기존 팩토리라 변경 없음                                                                                                         |
| `tests/service/domain/blog/post.test.ts` · `tests/route/blog/post.test.ts` · `tests/compose/blog.test.ts` | 정상 · 경계(첫 글 · 마지막 글) · 비공개 글 제외                                                                                 |
| `docs/domains/blog.md` · `docs/reference/consumer-contracts.md`                                           | 응답 키 추가 반영                                                                                                               |
| `docs/reference/api-endpoints.md`                                                                         | 새 **엔드포인트**가 아니면 카운트 불변. 새 엔드포인트면 표 행 + 파일별 카운트 + 합계(현재 **183**, `api-endpoints.md:458`) 갱신 |

새 엔드포인트(예: 사이트맵용 경량 목록)면 여기에 `route/blog/*.ts`(필요 시 새 팩토리 + `route/index.ts` 마운트), `lib/error-*`(필요 시), api-endpoints 표 3곳이 더해진다.

### 1.3 문서 갱신 의무(코드 변경 → 문서)

정본: `HUB/docs/guidelines/docs-maintenance.md` §2 트리거 표. 이번 변경에 걸리는 항목.

| 코드 변경                 | 갱신 문서(절)                                                                                                                                                 |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 라우트 추가 · 경로 · 인증 | `docs/reference/api-endpoints.md`(blog 표 + "파일별 라우트 카운트" + `API 라우트 등록 합계` 183 문장) + `docs/domains/blog.md`(엔드포인트 · 핵심 흐름 · 함정) |
| cron 추가                 | `docs/deploy.md` §1 크론 표("크론은 4개다" 문장) + `docs/reference/api-endpoints.md` "Vercel cron" 표 + `docs/guidelines/folder-guide.md` vercel.json 절      |
| 어드민 페이지             | `docs/admin-features.md`(§6 Blog, §15 라우트 구조, §18 파일 맵, 사이드바 그룹 나열)                                                                           |
| 스키마                    | `docs/reference/db-schema.md`(테이블 총 50개 문장 `:5`, blog 그룹 12개 `:79`, `posts` 행 `:110`) + `docs/domains/blog.md` 데이터 모델                         |
| 환경변수                  | `docs/reference/env.md`(키 표 · 키 수) + 도메인 전용이면 `docs/domains/blog.md`                                                                               |
| 에러코드                  | `docs/reference/lib-utilities.md`(코드 수 109, `:72` 부근 prefix 표) + `docs/domains/blog.md` 에러 표                                                         |
| `lib/*.ts` 신규 유틸      | `docs/reference/lib-utilities.md`(파일 수 33, 테스트 30개 문장 `:5`)                                                                                          |
| 공유 서비스 신규          | `docs/reference/shared-services.md` + 필요 시 `docs/architecture.md` §3                                                                                       |
| 소비자 응답 변경          | `docs/reference/consumer-contracts.md` 를 **먼저 대조**하고 갱신(6절)                                                                                         |
| 스크립트                  | `docs/utils/index.md`(`scripts/` 표에 1행, `--dry-run` 필수)                                                                                                  |
| 테스트 건수               | `docs/testing.md` §3 표(낡은 값 3427 정정)                                                                                                                    |

그 밖에 `docs/PROCESS.md` 체크리스트 갱신, 작업 종료 시 `docs/history/` 이관 + `docs/history/index.md` 1행이 요구된다(`docs-maintenance.md` §5).

---

## 2. `compose/blog.ts` 구조와 충돌 없는 분할

### 2.1 함수 목록(줄 범위)

| 구역                   | 줄        | 내용                                                                                                                                                                                                                                                                                                                                                       |
| ---------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 공용 표현식            | `10-13`   | `createPostTagsJsonExpression()` — 상관 서브쿼리 `JSON_ARRAYAGG`. 목록 · 상세가 공유                                                                                                                                                                                                                                                                       |
| `composeBlog` 시작     | `15`      | `({ db, env, storageService, imageProcessor })`                                                                                                                                                                                                                                                                                                            |
| `postService.db`       | `16-163`  | `getPostList :18-67`(동적 `where` + 정렬 `desc(createdAt), desc(postId)` `:55` + `COUNT(*)` 병렬 `:57-64`), `getPostById :69-94`, `getPostIdById :96-99`, `insertPost :101-121`(트랜잭션 + `post_tags`), `updatePost :123-145`(`Record<string,unknown>` 동적 set + `tagIds` 전체 재설정), `deletePost :147-154`(댓글 먼저 삭제), `incrementViews :156-161` |
| `commentService.db`    | `165-251` | `getPostCommentFlag :167`, `getCommentsByPostId :176-200`(마스킹 `:198`), `getCommentById`, `insertComment`, `updateComment`, `deleteComment`                                                                                                                                                                                                              |
| `messageService.db`    | `253-455` | `getUserProfile :255-271`, `getMessagesByUserId :273-364`(이미지 일괄 조회 `:306-338`, 정렬 `:322`), `insertMessage :366-390`, `deleteMessage`, `getMessageById :397-453`                                                                                                                                                                                  |
| `blogImageService`     | `457-512` | `storage` + `db`(`insertImageAsset` `:463`, `getImageList :481`) + `bucket` · `generateId` · `tokenSecret` · `uploadServerUrl`                                                                                                                                                                                                                             |
| `categoryDb` · `tagDb` | `514-532` | **서비스가 아닌 평범한 객체**. 라우트가 `deps.db` 로 직접 받는다(`route/blog/category.ts:17`). 서비스 계층이 없는 예외                                                                                                                                                                                                                                     |
| `adminDb`              | `534-594` | `getAllUsers`(`postsCount: sql\`0\`` `:545`), `getAllPosts :551-566`(페이지네이션 없음 · 본문 제외), `getAllComments`, `deleteUser`                                                                                                                                                                                                                        |
| 반환                   | `596-604` | `{ postService, commentService, messageService, blogImageService, categoryDb, tagDb, adminDb }`                                                                                                                                                                                                                                                            |

### 2.2 분할 가능성

- 프로젝트 규칙: `compose/` 는 "index · types · shared + 도메인별 파일 1개"(`HUB/docs/guidelines/folder-guide.md` compose 절). 파일 분할을 **금지하는 문장은 없지만** 선례도 없다(`compose/mail.ts` 1080줄 · `compose/drive.ts` 348줄 모두 단일 파일). 분할하려면 `folder-guide.md` · `architecture.md` §3 을 같이 고쳐야 한다.
- 충돌 없이 나누는 방법(권장): **파일이 아니라 순서로 나눈다.** 기능별로 건드리는 함수 구역이 다르다.

| 기능                                                                 | 건드리는 compose 구역                                                                                                                           | 다른 기능과 겹침                 |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| 스키마 + 공개 판정 헬퍼 + 예약                                       | `postService.db` 전부(`getPostList` · `getPostById` · `insert/updatePost`), `commentService.db` 2개, `adminDb.getAllPosts`                      | **가장 넓다. 먼저 하고 닫는다.** |
| API-01/03/04/05/08(목록 필드 · 다중 태그 · 검색 · 이전다음 · 댓글수) | `getPostList` 와 `getPostById`                                                                                                                  | 위와 같은 함수 → 순차 필수       |
| 임시저장                                                             | `postService.db` 에 새 메서드(`saveDraft` · `getDraft` · `discardDraft` · `publishDraft`), `deletePost`(작업본 정리 불필요 시 생략: FK cascade) | 새 메서드는 겹치지 않음          |
| API-07 댓글 원문                                                     | `getCommentsByPostId :176-200`                                                                                                                  | 독립                             |
| API-09 메시지 이미지 순서                                            | `:322`, `:419-429`                                                                                                                              | 독립                             |
| API-02 글 수                                                         | `categoryDb` · `tagDb`(`:514-532`)                                                                                                              | 독립(공개 조건 헬퍼는 의존)      |
| TOOLS                                                                | 파일 끝쪽에 새 `toolService.db` 추가(`:514` 앞)                                                                                                 | 독립                             |
| 이미지 크기                                                          | 새 메서드(`getImageDimensionsByKeys`)                                                                                                           | 독립                             |

- 권장 순서: ① 스키마 + `createPublicPostCondition` + 예약 + 응답 필드(`publishedAt` · `status`) → ② API-01/03/04/05/08 → ③ 임시저장 → ④ 나머지 독립 항목(병렬 가능). ①~③ 은 같은 함수를 고치므로 한 에이전트가 순차로, ④ 는 다른 에이전트가 같은 파일의 다른 구역을 고쳐도 되지만 병합 충돌 방지를 위해 compose 편집은 **한 에이전트가 마지막에 통합**하는 편이 안전하다. dto · service · route · tests · docs 는 기능별로 파일이 갈리므로 병렬이 가능하다(`dto/blog/post.ts` · `service/domain/blog/post.ts` · `route/blog/post.ts` 는 ①~③ 이 공유하므로 역시 순차).

---

## 3. 스키마 변경

### 3.1 blog 테이블 정의 전문(인용)

`HUB/db/schema.ts:126-221`.

```ts
export const posts = mysqlTable(
    'posts',
    {
        postId: int('postId').autoincrement().primaryKey().notNull(),
        categoryId: int('categoryId')
            .notNull()
            .references(() => categories.categoryId),
        title: varchar('title', { length: 255 }).notNull(),
        description: text('description').notNull(),
        updatedAt: datetime('updated_at').notNull(),
        createdAt: datetime('created_at').notNull(),
        views: int('views').default(0).notNull(),
        isPublished: boolean('isPublished').default(false).notNull(),
        isHide: boolean('isHide').default(false).notNull(),
        isNotice: boolean('isNotice').default(false).notNull(),
        isComment: boolean('isComment').default(true).notNull(),
    },
    (table) => [index('idx_posts_published_hide_created').on(table.isPublished, table.isHide, table.createdAt)],
)
```

`comments`(`:146-162`): `commentId` PK, `postId` FK(`posts`, cascade 없음), `userId` FK(`user`, cascade), `comment` text, `updated_at` · `created_at` datetime, `isHide` bool; 인덱스 `idx_comments_post_created(postId, created_at)`.
`tags`(`:164-167`): `tagId` PK, `tag` varchar(255). `categories`(`:169-173`): `categoryId` PK, `category` varchar(255), `isHide` bool. `post_tags`(`:175-186`): `postId`·`tagId` 둘 다 FK `onDelete: 'cascade'`, 이름 없는 `unique(postId, tagId)`.
`image_assets`(`:204-222`): `id` varchar(36) PK, `r2_key` varchar(255) NOT NULL **unique**, `bucket`, `mime_type`, `size_bytes` int NOT NULL, `width` int NULL, `height` int NULL, `checksum` varchar(64) NULL, `uploaded_by` FK(set null), `created_at`/`updated_at` datetime; 인덱스 `idx_image_assets_created`.
`messages`(`:224-239`) · `message_images`(`:241-254`: `order` int NULL, `unique(messageId, imageId)`) 는 02 문서 §3 과 같다.

타입 export: `HUB/db/schema.ts:798-799` `Post`, `Comment`(`$inferSelect`). 새 테이블도 `$inferSelect` 로 export 한다(`db-schema-change.md` "스키마 작성 관례").

### 3.2 변경 유형별 절차와 위험

공통 절차(`db-schema-change.md` 변경 절차): ① `db/schema.ts` 수정 → ② `bun run db:generate` 로 `drizzle/`(gitignored) 의 DDL 을 눈으로 확인(커밋 금지) → ③ **사용자 TTY** 에서 `bun run db:push`(인터랙티브이므로 무인 실행 금지) → ④ `db:studio` 또는 어드민으로 확인 → ⑤ `reference/db-schema.md` · `domains/blog.md` 갱신. 이 조사에서는 DB · 파일 생성 명령을 실행하지 않았으므로 아래 DDL 이 실제로 어떤 SQL 로 나오는지는 **미확인**이다.

| 변경                                   | 파괴성                          | 위험 · 주의                                                                                                                                                                             | 근거                                              |
| -------------------------------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| nullable 컬럼 추가(`published_at` 등)  | 비파괴                          | 기존 행은 NULL. 백필 전까지 NULL 을 코드가 어떻게 다루는지 정해야 한다(5.2절: 백필을 코드 배포 **전**에)                                                                                | `db-schema-change.md` "not-null 추가 / 타입 축소" |
| `categoryId` NOT NULL → NULL 허용      | 완화 방향이라 데이터 손실 없음  | FK 는 유지된다. drizzle-kit 이 `MODIFY` 를 내는지 FK 를 떼었다 붙이는지 **미확인** → `db:generate` 로 확인                                                                              | `HUB/db/schema.ts:131-133`                        |
| 새 테이블(`post_drafts`, `site_tools`) | 비파괴                          | FK `onDelete: 'cascade'` 를 `post_tags` 처럼 둬야 `page/admin/db.ts:443-447` 의 수동 삭제 · `compose/blog.ts:147-154` 가 코드 변경 없이 동작한다                                        | `HUB/db/schema.ts:179-181`                        |
| 인덱스 추가                            | 비파괴(큰 테이블이면 잠금 시간) | posts 행 수는 미확인(소규모 개인 블로그로 추정)                                                                                                                                         | —                                                 |
| 인덱스 제거 · 교체                     | 위험                            | FK 컬럼의 단일 인덱스를 지우면 `ER_DROP_INDEX_FK` 로 push 가 중단된 전례가 있다. drizzle 는 CREATE 전에 DROP 을 실행한다 → **새 인덱스를 먼저 push 하고 옛 인덱스 삭제는 다음 push 로** | `HUB/docs/deploy.md` §3 표 마지막 행, `92d5a40`   |
| unique 추가                            | 인터랙티브 질문 + 중복 시 실패  | push 전 중복 검사(`docs/utils/check-audit-duplicates.ts` 선례)                                                                                                                          | `HUB/docs/deploy.md` §3                           |
| 컬럼 삭제 · rename                     | 파괴적                          | rename 은 drop + add 로 인식 → 데이터 유실. 이번 범위에 없음                                                                                                                            | `db-schema-change.md` "파괴적 변경"               |
| JSON 컬럼에 리터럴 default             | 불가                            | `tag_ids` 같은 json 은 default 없이 nullable 로                                                                                                                                         | `db-schema-change.md` MySQL 제약 표               |
| FULLTEXT                               | drizzle 가 표현 못 함           | `scripts/mail-fulltext-index.ts`(raw DDL, 멱등, information_schema 로 존재 확인)가 선례. `db:push` 가 관리하지 않는다                                                                   | `HUB/docs/reference/db-schema.md:141`             |

물리 컬럼명 관례: 레거시 blog 테이블은 camelCase(`isPublished`), `created_at` 만 snake_case. **신규 테이블은 snake_case**(`db-schema-change.md` "물리명 ↔ TS 필드"). 따라서 `posts` 에 추가하는 컬럼은 레거시 계열이라도 기존 `updated_at` 처럼 snake_case(`published_at`)로 두는 것이 가장 덜 어색하다(`updated_at`/`created_at` 이 이미 snake). 인덱스 이름은 `idx_<table>_<컬럼들>`.

### 3.3 기존 데이터 백필의 선례

- `scripts/backfill-thread-id.ts`: `--dry-run`(`process.argv.includes('--dry-run')`) 지원, 계정별 스캔 → 500건 청크 `inArray` 갱신, `closeDb()` 후 종료. `docs/utils/index.md` 의 "레포 내 스크립트" 표에 1행으로 등록한다. 실 DB 를 바꾸는 스크립트는 dry-run 을 먼저 제공 · 실행한다(`docs/utils/index.md` 규칙).
- 프로덕션 DB 에 닿는 실행은 사용자가 만든 `.env.production.local` + `bun --env-file=.env.production.local run <스크립트>` 방식(에이전트는 파일을 읽지 않고 명령에만 넘김). HANDOFF 에는 해당 파일이 남아 있을 수 있다고 적혀 있다(미확인). 이번 작업의 `published_at` 백필도 이 방식이 선례다.
- 백필 SQL 한 줄로 충분하다: `UPDATE posts SET published_at = created_at WHERE isPublished = 1 AND published_at IS NULL`. 단 레포 규칙(Drizzle 만, raw SQL 자제)에 맞춰 스크립트에서 `db.update(posts).set({ publishedAt: posts.createdAt }).where(and(eq(isPublished,true), isNull(publishedAt)))` 형태로 쓴다(컬럼 간 대입은 drizzle 가 지원하는지 **미확인** → 안 되면 `sql\`${posts.createdAt}\``).

### 3.4 프로덕션 반영 순서와 롤백

선례: 메일 계정 순서 작업(`PROCESS.md` g항) — 스키마 push → 코드를 `dev` 로 fast-forward → Vercel 자동 배포 → 무인증 스모크.

1. 추가형 스키마만 `db:push`(사용자). 옛 코드는 새 컬럼을 무시하므로 이 시점에 서비스 영향 없음.
2. 백필 스크립트 `--dry-run` → 실제 실행(`published_at`).
3. 코드 배포(`dev` 푸시 → Vercel 자동 배포, `HUB/docs/deploy.md` §1).
4. 무인증 스모크(`/api/health` 200, `/api/blog/posts` 200 — `PROCESS.md` g항 선례) + admin 쿠키로 새 필드 확인은 사용자.
5. bblog 배포(b-hub 가 먼저, 04 §4.5).

롤백: 코드는 이전 커밋으로 되돌리면 된다(옛 코드는 새 컬럼 · 테이블을 무시). **스키마는 되돌리지 않는다**(추가형이라 남겨 두어도 무해). 단 `categoryId` NULL 허용 후 NULL 행이 생겼다면 옛 코드가 그 행을 `categoryName: null` 로 읽을 뿐 오류는 없다(`leftJoin`, `compose/blog.ts:38`). 새 테이블 삭제 · 컬럼 삭제는 사용자 결정 사항이다.

---

## 4. 기능별 조사

### 4.1 임시저장

**현재 상태**

- `isPublished=false` 행이 곧 임시저장이다. 생성 DTO 기본값 false(`dto/blog/post.ts:32`), bblog 에디터의 `임시저장` 버튼은 `isPublished:false` 로 POST/PUT 한다(`01-bblog-inventory.md:378-406`). 비admin 목록 · 상세는 서버가 걸러 낸다(`route/blog/post.ts:31`, `service/domain/blog/post.ts:84`). admin 세션이면 `?isPublished=false` 로 보인다. admin 용 별도 필터 UI 는 SSR 어드민 `page/admin/db.ts:400-401`(`published=y|n`).
- **발행된 글에서 `임시저장` 을 누르면 글이 비공개가 된다**(`01-bblog-inventory.md:406`). 작업본이 없어서다.
- 생성 DTO 는 `title`(1~255) · `description`(min 1) · `categoryId`(positive int)가 필수(`dto/blog/post.ts:27-33`). 수정 DTO 는 전부 optional 이지만 값이 있으면 같은 제약(`:35-44`). 초안이 빈 제목 · 빈 본문 · 카테고리 없음으로 저장될 수 없다.
- DB: `categoryId` int **NOT NULL** + FK(`categories.categoryId`, onDelete 미지정 = 글이 있는 카테고리는 삭제 불가), `title` · `description` NOT NULL(`db/schema.ts:131-136`).
- `PUT /posts/:id` 는 `updatedAt` 을 항상 갱신한다(`compose/blog.ts:126`). 자동 저장이 이 경로를 쓰면 사이트맵 `lastModified` · 수정됨 표시가 매번 바뀐다 → 자동 저장은 **`posts.updated_at` 을 건드리지 않는 별도 경로**여야 한다.

**설계 선택지와 변경 범위**

| 항목               | A. 1:1 작업본 테이블 `post_drafts`(권장)                                                                                                                                                                                                      | B. `posts` 에 `draft_*` 컬럼                                                                                                     | C. 리비전 테이블(`post_revisions`)                |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| 스키마             | 새 테이블: `post_id`(PK = FK `posts` cascade), `title` varchar(255) default `''`, `description` longtext/text, `category_id` int NULL(FK 없음 또는 set null), `tag_ids` json NULL, `saved_at` datetime, `base_updated_at` datetime(충돌 감지) | `posts` 에 5~6개 nullable 컬럼: `draft_title`, `draft_description`, `draft_category_id`, `draft_tag_ids`(json), `draft_saved_at` | 새 테이블 + 버전 번호 · 종류(`autosave`/`manual`) |
| `posts` 행 영향    | 없음                                                                                                                                                                                                                                          | 행이 넓어짐(목록 쿼리는 컬럼을 명시하므로 영향 없음: `compose/blog.ts:22-36`, `page/admin/db.ts:413-425`)                        | 없음                                              |
| 조회수 행과의 경합 | 없음(별도 행)                                                                                                                                                                                                                                 | **있음.** `incrementViews`(`compose/blog.ts:156-161`)가 같은 행을 UPDATE 하므로 자동 저장(수 초 간격)이 같은 행 락을 놓고 경합   | 없음                                              |
| 삭제               | FK `onDelete:'cascade'` 로 코드 변경 불필요(`page/admin/db.ts:443-447` · `compose/blog.ts:147-154` 가 수동 삭제여도 cascade 가 처리)                                                                                                          | 필요 없음                                                                                                                        | cascade                                           |
| 발행 시            | 트랜잭션: 작업본을 `posts` 로 복사 + `post_tags` 재설정 + 작업본 삭제                                                                                                                                                                         | 한 행 UPDATE(MySQL 단일 테이블 UPDATE 의 대입은 왼쪽부터 평가되므로 순서에 의존하지 말고 앱 코드에서 읽고 쓴다)                  | 최신 리비전 → `posts`                             |
| 에디터 로드        | admin 상세 응답에 `draft` 를 합쳐 한 번에(`LEFT JOIN`)                                                                                                                                                                                        | 이미 같은 행                                                                                                                     | 별도 조회                                         |
| 변경 파일 수       | schema + dto + service + compose + route + admin(SSR) + tests                                                                                                                                                                                 | 위에서 compose 의 삭제 · 발행만 단순                                                                                             | 가장 많음                                         |
| 단점               | 새 테이블 1개(테이블 총수 50 → 51)                                                                                                                                                                                                            | 경합, 컬럼 중복, 확장(이력) 불가                                                                                                 | 범위 초과                                         |

- **권장 규칙(메인 세션 방향과 맞춤)**: `posts.isPublished=false`(초안)이거나 `published_at` 이 미래(예약)인 글은 공개본이 없으므로 **`posts` 본행을 제자리에서 저장**한다. 이미 공개된 글(`isPublished=true` 이고 `published_at <= now`)을 고칠 때만 `post_drafts` 에 쓴다. 이렇게 하면 새 글 초안에는 작업본 행이 필요 없다.
- **경쟁 조건**: 예약 시각이 지나는 순간 자동 저장이 도착할 수 있다. 저장은 트랜잭션 안에서 `SELECT ... FOR UPDATE` 로 공개 여부를 판정한 뒤 분기해야 공개본이 덮이지 않는다. Drizzle MySQL 에서 `FOR UPDATE` 지원 여부(`.for('update')`)는 **미확인** → 구현 시 확인. 대안: 저장 UPDATE 의 WHERE 에 `isPublished = 0 OR published_at > :now` 를 넣고 영향 행이 0 이면 작업본 경로로 넘어간다(락 없이 가능).
- **초안 검증 완화**: 새 DTO(`postDraftSaveSchema`)는 `title` 빈 문자열 허용(DB NOT NULL 이므로 `''` 저장), `description` 빈 문자열 허용, `categoryId` nullable. `title` 상한 255 와 `description` 상한(미정; text 는 64KB, 한글 3바이트라 약 2만 자 한도 → `description` 이 `text` 라 긴 글은 잘림 가능성. 현재 상한 없음. `longtext` 변경 여부는 **미확인 사항**으로 사용자 확인 필요)은 유지. **발행 시점에 전부 검증**(`title` min 1, `description` min 1, `categoryId` 필수)해야 하므로 발행 경로(`isPublished=true` 또는 `publishedAt` 지정)는 현재 `postCreateSchema` 의 필수 제약을 그대로 재사용하는 `superRefine` 또는 별도 스키마가 필요하다. 이 검증은 서비스 또는 라우트에서 하고 실패 시 `VALIDATION_ERROR`(기존 코드) 를 쓴다.
- `categoryId` NULL 허용은 FK 를 유지한 채 가능하다(NULL 은 FK 검사 대상이 아님). 응답 타입이 `categoryId: number | null` 로 바뀌므로 02 · 05 의 타입 계약과 시안 fixture 타입을 같이 고쳐야 한다. 공개 글은 항상 non-null 이므로 공개 응답은 영향 없다.
- **API 안(제안)**: 신규 `PUT /api/blog/posts/:id/draft`(자동 저장, admin), `DELETE /api/blog/posts/:id/draft`(버리기), `POST /api/blog/posts`(초안 생성은 기존 경로, 완화된 검증), 상세 `GET /posts/:id`(admin)가 `draft` 를 함께 돌려줌, 목록에 `status` 필터. 자동 저장은 충돌 감지를 위해 `baseUpdatedAt` 를 받아 서버 값과 다르면 409(새 에러 코드 `BLOG_DRAFT_CONFLICT` 가 필요하면 3파일). 라우트 등록 순서는 5.4절 주의.
- **admin 목록 필터**: SSR `listPosts`(`page/admin/db.ts:381-433`)의 `published` y/n 필터를 `status`(draft/scheduled/published) 로 확장, "작업본 있음" 배지(`EXISTS post_drafts`). JSON `GET /api/blog/admin/posts`(`compose/blog.ts:551-566`)는 전체를 페이지네이션 없이 돌려주므로 `status` · `publishedAt` · `hasDraft` 필드만 더하고 형태는 유지(소비자 계약).
- 정리: 오래된 작업본의 정리는 필요 없다(글당 최대 1행).

### 4.2 예약 발행

**날짜 컬럼과 시간대**

- `posts.created_at`/`updated_at` 은 `datetime`(fsp 없음, 기본값 없음, 앱이 `new Date()` 를 넣음 `compose/blog.ts:111-112`). drizzle `datetime` 은 쓸 때 `toISOString()` 에서 `T`/`Z` 를 떼고, 읽을 때 `value.replace(' ','T') + 'Z'` 로 UTC 로 해석한다(`HUB/node_modules/drizzle-orm/mysql-core/columns/datetime.js:29-34`). 따라서 **저장값은 UTC 벽시계**이고 프로세스 시간대(`TZ`)와 무관하다. 응답은 `c.json` 이 ISO 8601 `...Z` 로 직렬화(02 §2).
- `timestamp(3)` 컬럼(`log_events.created_at` 등)은 다르다: `compose`/`page/admin/db.ts:72-86` 이 `created_at > date_sub(now(), interval 1 day)` 로 SQL `now()` 를 쓴다. `timestamp` 는 MySQL 세션 시간대 기준이라 문제없지만 **`datetime` 컬럼에 `now()` 를 쓰면 DB 서버 `time_zone` 이 UTC 가 아닐 때 어긋난다**(DB `time_zone` 미확인). → 예약 비교는 JS 에서 `new Date()` 를 바인딩한다.
- dayjs 는 `package.json` 에 있으나(`^1.11.21`) 소스에서 import 하는 곳이 없다(`grep` 결과 없음). 시각 계산은 `Date` 로 충분하다(상수화: `SCHEDULE_MIN_LEAD_MS` 등).
- 입력 DTO: `publishedAt: z.iso.datetime({ offset: true })` 를 `Date` 로 변환(`.transform((v) => new Date(v))`) 또는 `z.coerce.date()`. 과거 시각은 "즉시 발행"으로 취급할지 400 으로 거절할지 정책 결정이 필요하다(제안: 과거 · 현재 → 즉시 공개).
- `posts.published_at datetime NULL` 추가(04 API-10 과 동일). 의미: **공개가 시작되는 시각.** `isPublished=true` 이고 `published_at <= now` 이면 공개, `isPublished=true` 이고 `published_at > now` 이면 예약, `isPublished=false` 이면 초안. 응답에 파생 `status: 'draft' | 'scheduled' | 'published'` 를 더하면 소비자가 판정을 중복하지 않는다. `isPublished` 필드는 요청 · 응답에 그대로 둔다(bblog · SSR 어드민 · 인덱스가 의존).
- 정렬 기준: 지금 `created_at desc, postId desc`(`compose/blog.ts:55`). 예약 글은 오래전에 작성되었어도 공개 시각에 홈 맨 위에 나타나야 하므로 **`published_at desc, postId desc` 로 바꾸는 것을 권한다**(이 결정은 04 의 "별도 결정" 항목이며 메인 세션 확인 필요). 인덱스: 기존 `idx_posts_published_hide_created(isPublished,isHide,created_at)` 는 정렬 컬럼이 `created_at` 이라 새 정렬에는 못 쓴다 → `idx_posts_public_published(isPublished, isHide, published_at)` 를 **추가**하고, 기존 인덱스는 코드가 `created_at` 정렬을 완전히 떠난 뒤 별도 push 로 제거(3.2절 FK 인덱스 삭제 순서 함정은 이 인덱스가 FK 컬럼이 아니라서 해당 없음). `tests/db/schema.test.ts:34-36` 이 기존 인덱스 컬럼을 단언하므로 교체 시 이 테스트를 갱신해야 한다.
- 백필: `published_at = created_at`(공개 글 전부, 3.3절). **코드 배포 전에 끝내야 한다.** 공개 조건이 `published_at <= :now` 이면 NULL 행은 사라지므로(fail-closed) 백필이 늦으면 글이 전부 숨는다. 같은 이유로 모든 쓰기 경로(5.2절 표)가 `isPublished` 를 true 로 만들 때 `published_at` 을 같이 채워야 한다 — 빠뜨리면 "발행했는데 안 보이는" 안전한 방향으로 실패한다.

**공개 판정이 들어가야 하는 지점** — 5.2절에 표로 정리했다(14곳).

**cron · 무효화**

- `vercel.json` `crons` 4개: `/api/drive/lifecycle/evict-r2`(`0 3 * * *`), `/api/drive/lifecycle/auto-promote`(`0 5 * * *`), `/api/metrics/archive`(`20 4 * * *`), `/api/logs/purge`(`40 4 * * *`). 전부 하루 한 번(UTC).
- 인증: `lib/cron-auth.ts` `verifyCronAuth(c, secret)` — `Authorization: Bearer <secret>` 또는 `x-cron-secret` 이 `UPLOAD_SERVER_SECRET` 과 상수 시간 비교(`isSecretMatch`)로 일치해야 통과. Vercel 이 붙이는 `Authorization: Bearer $CRON_SECRET` 이 통과하려면 Vercel 의 `CRON_SECRET` 이 `UPLOAD_SERVER_SECRET` 과 같아야 한다(`HUB/docs/deploy.md` §1). `CRON_SECRET` 은 `lib/env.ts` 에 없다.
- 라우트 구조: `route/drive/lifecycle.ts:14-40` — `route.on(['GET','POST'], path, withErrorHandling(async (c) => { verifyCronAuth(c, deps.uploadServerSecret); ...; return c.json(successResponse(...)) }))`. 시크릿은 `route/index.ts:330,344,388` 이 `deps.uploadServerSecret ?? ''` 로 주입. `route/logs/purge.ts` 는 같은 경로의 어드민 POST 가 있어 크론은 GET 전용.
- **새 cron 을 더하는 방법**: ① `vercel.json` `crons` 에 항목 추가(경로 = 라우트 경로, `framework: null` · rewrite 건드리지 말 것 `HUB/docs/memory/stack-and-invariants.md`) ② 라우트(예: `route/blog/publish-due.ts` 또는 `route/blog/post.ts` 의 `GET /publish-due`, 5.4절 등록 순서) ③ `route/index.ts` 마운트 + 시크릿 주입 ④ `deploy.md` · `api-endpoints.md`("Vercel cron" 표 + 카운트) · `folder-guide.md` vercel.json 절 갱신 ⑤ 테스트(`tests/route/**` + `tests/lib/cron-auth.test.ts` 선례).
- **cron 주기 제약은 미확인.** 모든 기존 cron 이 일 1회라 sub-daily 스케줄이 허용되는 플랜인지 알 수 없다(Vercel 플랜 · 정책은 이 조사에서 확인하지 못함). HANDOFF 는 "사용자가 크론 비활성화 중"이라 적었다. 따라서 예약 발행의 "몇 분 안에 나타남"은 **cron 에 의존하지 않는 설계**로 한다: 공개 여부는 질의 시각 비교로 결정되고, bblog 가 홈 · 목록 · 사이트맵 · 피드를 짧은 `revalidate`(예: 300초)로 재생성하면 충족된다. 즉시 무효화가 필요한 곳은 발행 · 수정 · 삭제 시점의 b-hub → bblog 호출이다.
- **b-hub → bblog 호출 가능성**: 현재 b-hub 의 아웃바운드 HTTP 는 Discord 웹훅(`lib/discord.ts:40`, 타임아웃 3초 · 20건/분 예산)과 외부 API 연동뿐이다. bblog 의 무효화 엔드포인트 `POST /api/revalidate` · `/api/revalidate/path`(`BB/app/api/revalidate/route.ts:8-13`, `path/route.ts:8-12`)는 **브라우저 세션(`getServerSession` → `GET {API}/api/auth/get-session` + 쿠키)을 요구**하므로 서버 간 호출에는 못 쓴다. b-hub 의 `lib/env.ts` 에는 bblog URL · 시크릿이 없다(`SITE_URL` 이 있으나 소비 코드가 없는 선언뿐 `env.md:51`). 필요한 것:
    - b-hub: `lib/env.ts` 에 `BLOG_REVALIDATE_URL`(url), `BLOG_REVALIDATE_SECRET`(문자열) optional 2개(이름은 제안) → `docs/reference/env.md`. 호출 서비스는 `service/shared/` 에 `createSiteRevalidator`(주입형 `fetchFn`, 타임아웃 상수, 실패는 삼키고 `captureException`) → `composeShared` 에서 생성 → `ComposeBlogArgs` 로 주입 → `docs/reference/shared-services.md`. 3차 결정(R-01): `waitUntil` 을 들이지 않고 응답 전에 `await`, Discord 알림만 fire-and-forget(`HANDOFF.md` §4)이므로 짧은 타임아웃으로 await 하되 실패가 글 저장 응답을 깨지 않게 한다.
    - bblog: 비밀 토큰(헤더 `Authorization: Bearer`) 검증 라우트 신설(상수 시간 비교). 이는 bblog 구현 문서 소관.
    - 보내는 내용 제안: `{ postIds, categoryChanged, tagIds }` → bblog 가 태그 · 경로를 계산. b-hub 가 bblog 의 `CACHE_TAG`(`BB/lib/constants.ts:13-49`) 이름을 알면 결합이 생기므로 "무엇이 바뀌었는지"만 보내는 쪽을 권한다.

### 4.3 TOOLS 의 DB 이전

**지금 값**(7개, `BB/lib/constants.ts:77-` · `BB/mockup/entities/owner.constant.ts` 의 `TOOL_LINKS`; 시안은 `id` · `label` · `href` · `icon` · `isExternal`)

| id        | 이름                            | 주소                        | 시안 아이콘(lucide) |
| --------- | ------------------------------- | --------------------------- | ------------------- |
| storage   | 스토리지                        | https://storage.gumyo.net   | `BoxIcon`           |
| mail      | 개인 메일함                     | https://mail.gumyo.net      | `MailIcon`          |
| deal      | 핫딜 모음                       | https://deal.gumyo.net      | `FlameIcon`         |
| calendar  | CalDAV 캘린더                   | https://calendar.gumyo.net  | `CalendarIcon`      |
| luck      | 로또 번호 확인기                | https://luck.gumyo.net      | `CloverIcon`        |
| badge     | 뱃지 생성기                     | https://badge.hyns.dev      | `ImageIcon`         |
| rirekisyo | 일본어 이력서/경력기술서 생성기 | https://rirekisyo.gumyo.net | `FileTextIcon`      |

**설계(제안)**

- 새 테이블 `site_tools`(snake_case, 신규 계열 관례): `id` int PK autoincrement, `slug` varchar(50) unique(시안의 `id`: `storage` 등), `label` varchar(100), `href` varchar(500), `icon` varchar(50)(lucide 아이콘 **이름 문자열**, 예 `Box`), `sort_order` int default 0, `is_hide` boolean default false, `created_at`/`updated_at` datetime(레거시 blog 계열과 같은 `datetime`, 앱이 값 설정). 인덱스 `idx_site_tools_sort(is_hide, sort_order)`. 메일 `sort_order` 선례: `mail_accounts.sort_order` 추가와 `PUT /api/mail/accounts/order`(`PROCESS.md` b·c항, 목록은 `sort_order asc, id asc`).
- 아이콘은 문자열로만 저장하고(코드를 DB 에 두지 않음), bblog 가 허용 아이콘 이름 → 컴포넌트 맵을 가진다. 알 수 없는 이름은 기본 아이콘으로. b-hub 는 아이콘 이름을 **허용 목록**(DTO `z.enum` 또는 정규식 `^[A-Za-z0-9]+$`)으로 검증해 임의 문자열 주입을 막는다.
- `href` 검증: `lib/url-validator.ts`(존재함, 용도 미확인)를 재사용할 수 있는지 확인 필요. 최소한 `https:` 만 허용(`javascript:` 차단 — JSON-LD · `<a href>` 로 그대로 나가므로 필수).
- 선례(구현 패턴): category · tag 가 **서비스 없이** `categoryDb`/`tagDb` 객체 + 라우트가 `deps.db` 로 직접 받는 구조(`compose/blog.ts:514-532`, `route/blog/category.ts:16-22`)이고, post 는 정식 `service + ServiceDb`다. 신규는 정식 구조(`service/domain/blog/tool.ts` + `compose` 안 `toolService.db`)를 권한다 — `categoryDb` 방식은 단위 테스트가 `deps.db` mock 으로만 가능하고 서비스 계층 규칙(`architecture.md` §2)에서 벗어난 예외이기 때문.
- 엔드포인트(제안): `GET /api/blog/tools`(공개, `is_hide=false`, `sort_order asc, id asc`) · admin `POST` · `PUT /:id` · `DELETE /:id` · `PUT /order`(배열 순서 저장). 각각 `requireAdmin` 인라인 클로저(`route/blog/category.ts:27-32` 복사) 또는 `withAdmin`(`lib/with-auth.ts:17`, 문서상 새 라우트의 기본). 5개 라우트 → `api-endpoints.md` 합계 183 → 188.
- **초기 데이터 넣는 선례**: 스키마 시드 스크립트 선례는 없다(`scripts/` 3개는 백필 · 인덱스 보강). 선택지: ① `scripts/seed-site-tools.ts`(`--dry-run`, 멱등: slug 로 존재 확인 후 insert, 위 7행) ② 어드민 SSR 에서 수동 입력. ①을 권한다.
- **SSR 어드민 비용**(`HUB/docs/guidelines/admin-page.md` 체크리스트 7단계): `page/admin/db.ts`(`AdminDb` 에 `listSiteTools` · `insertSiteTool` · `updateSiteTool` · `deleteSiteTool` · `moveSiteTool`, 파일 1339줄이므로 blog 구역 `:381-519` 옆) → `page/admin/pages/blog.tsx`(525줄)에 더하거나 새 `tools.tsx`(권장: 새 파일, 병렬 작업 충돌 방지) → `page/admin/index.ts:72` 부근 마운트 → `page/admin/nav.ts:19-26` Blog 그룹에 `{ href: '/admin/blog/tools', label: 'Tools' }` → (선택) 대시보드 카운트 → `tests/page/admin/helpers.ts`(`stubAdminDb` 의 `base` 에 새 메서드 스텁 추가: `as unknown as AdminDb` 캐스팅이라 누락을 tsc 가 못 잡음) + `tests/page/admin/index.test.ts` 스윕 배열에 목록 경로 추가(`:25` 부근) → `docs/admin-features.md`. 폼은 POST → 303, CSRF 는 `CsrfField` 컴포넌트가 자동(`page/admin/csrf.ts`; 변경 요청 본문에 `_csrf` 필수 `:11,35-38`), 컬렉션 루트 생성 폼 선례는 카테고리(`blog.tsx:476-481`). JSON API 와 SSR 은 별개 계층이므로 둘 다 구현해야 한다(어드민 SSR 은 `page/admin/db.ts` 로 Drizzle 직접 접근).
- 비용 추정(상대): schema 1 + dto 1 + service 1 + compose 1 + route 1 + route/index 1 + SSR 4 + tests 5 + docs 6 + script 1 = 약 22개 파일 변경, 신규 7~9개. blog 코어 변경 중 가장 독립적이라 병렬 작업에 적합하다.

### 4.4 이미지

**upload-server 처리**(`HUB/deploy/upload-server/blog-image-handler.ts`, `index.ts`)

- 라우트 `POST /upload-blog-image`(`index.ts:82-110`). 폼 필드 `file` · `assetId` · `s3Key` · `uploadToken`. 검증: `isValidAssetId`(`^[A-Za-z0-9_-]+$`), MIME ∈ `jpeg · png · gif · webp`(`index.ts:46`), 크기 ≤ 10 MiB(`:45`), `s3Key === ${assetId}.webp`(`handler:50`).
- 처리: 임시 디스크 저장 → `sharp(buffer).webp({ quality: 80 })`(`index.ts:36`) 변환 **1종** → 메타데이터(`width`/`height`, 실패 시 0) → R2 `uploadBuffer(s3Key, webpBuffer, 'image/webp')` → hub `POST {HUB_BASE_URL}/api/blog/images/complete` 콜백(JSON `{assetId, s3Key, uploadToken, sizeBytes, width, height}`).
- **리사이즈 없음, 변형 1개, 키 `{assetId}.webp`**. GIF 는 `sharp(buffer)` 에 `animated` 옵션이 없어 첫 프레임만 변환될 가능성이 높다(sharp 동작, 미확인). 업로드 크기 제한은 클라이언트(`BB`)에서도 10MB.
- hub `complete`(`service/domain/blog/blog-image.ts:108-142`): HMAC 토큰 검증(10분 TTL) + `s3Key === ${assetId}.webp` 강제 + `image_assets` insert(`mimeType` 고정 `image/webp`, `checksum` 항상 null). `delete`(`:148-156`)는 `allowedKeys = [${id}.webp, blog/${id}.webp]` 만 허용 → **변형 키를 늘리면 이 목록과 삭제 로직을 같이 고쳐야 한다**(변형 객체가 R2 에 남는 누수 방지).
- 공개 URL: `storageService.getUrl(key)` = `${R2_CUSTOM_DOMAIN ?? R2_CUSTOME_DOMAIN ?? 'https://blogimg.gumyo.net'}/${key}`(`compose/shared.ts:60-64`). 메시지 이미지는 `https://blogimg.gumyo.net/${r2Key}` 하드코딩(`compose/blog.ts:332,442`). `BB/next.config.ts:6-13` `remotePatterns` 는 `*.gumyo.net` https 만 허용.
- 키 레거시: `delete` 가 `blog/${id}.webp` 도 허용하고 BB 의 ImageModal 이 `/thumbnail.webp` → `/pc.webp` 치환을 한다(`consumer-contracts.md` 1.7)는 것은 **과거에 다변형 키 규칙이 있었다**는 흔적이다. 현재 DB 에 어떤 키가 있는지는 **미확인**(`image_assets.r2_key` 조회가 필요; 읽기 전용 조회로 사용자에게 요청).

**글 본문 이미지 ↔ `image_assets` 연결**

- 본문은 마크다운 원문(`description` text)이고 이미지는 `![alt](https://blogimg.gumyo.net/{uuid}.webp)` 형태로 삽입된다(`consumer-contracts.md` 1.6: 에디터가 `![file.name](url)` 삽입). **posts 와 image_assets 를 잇는 테이블이 없다.** `getImageList`(`compose/blog.ts:481-506`)가 "메시지에 안 쓰인 에셋" 전부를 돌려주는 것도 그래서다(본문 사용 여부를 모름).
- 연결 가능: 본문에서 URL 을 정규식으로 뽑고(`!\[[^\]]*\]\((https?://[^\s)]+)\)` + `<img src>`), CDN 접두를 떼어 `r2_key` 를 얻은 뒤 `image_assets` 를 `inArray(r2Key, keys)` 로 조회하면 `width`/`height` 를 얻는다. `r2_key` 에 unique 인덱스가 있어(`schema.ts:208`) 한 번의 IN 질의로 끝난다. 구현 위치: 순수 함수 `lib/markdown-images.ts`(신규, `lib/` 유틸이므로 `docs/reference/lib-utilities.md` 갱신 의무) + 서비스 + compose 의 `getImageDimensionsByKeys`. 응답: 상세에 `images: [{ url, width, height }]`.
- 한계: `width`/`height` 가 NULL 인 행(업로드 때 메타 실패 → 0 → NULL 변환 `dto/blog/image.ts:16-27`)이 있다. 외부 URL · 삭제된 에셋 · 레거시 키는 매칭 안 됨 → bblog 가 크기 없이 처리하는 폴백이 필요. NULL 행은 백필 스크립트가 R2 에서 읽어 `sharp.metadata()` 로 채울 수 있다(`storageService.getObject` 존재 `storage.ts:97`).

**해상도별 변형 옵션**

| 안  | 내용                                                                                | b-hub 변경                                                                                                                                                                       | 배포                                                                                                                                                                                     | 비고                                                                                                                       |
| --- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| A   | 변형을 만들지 않고 bblog 의 `next/image`(Vercel 이미지 최적화)가 `srcset` 을 만든다 | 크기 정보(위)만                                                                                                                                                                  | b-hub → bblog                                                                                                                                                                            | 비용 최소. 원본 webp 가 입력이라 큰 원본은 CDN 전송이 큼. Vercel 이미지 최적화 사용량 한도는 미확인                        |
| B   | Cloudflare 이미지 변환(`/cdn-cgi/image/width=...`)을 `blogimg.gumyo.net` 에         | 없음                                                                                                                                                                             | Cloudflare 설정                                                                                                                                                                          | 해당 기능이 존 · 플랜에서 켜져 있는지 **미확인**                                                                           |
| C   | 업로드 때 변형을 만든다(예: 너비 480/768/1080/1440/1920 webp)                       | upload-server `blog-image-handler.ts` + `complete` DTO(`variants` 추가형) + `image_assets` 변형 저장(json 컬럼 또는 변형 테이블) + `delete` 키 확장 + 백필 스크립트(기존 이미지) | **upload-server 는 별도 Docker 서비스**: 코드 반영 후 사용자 서버에서 재빌드. caldav-proxy 는 `~/server/compose.yml` 사본 방식이었음(`deploy.md` §4); upload-server 도 같은지 **미확인** | 의존성 버전 불일치: 루트 `sharp ^0.35.5`, upload-server `sharp ^0.34.4`. 가장 큰 변경. 기존 이미지는 변형이 없어 폴백 필요 |

권장: **A 로 시작**(크기 정보 + 키 충돌 없는 최소 변경), 비용 · 품질 문제가 확인되면 C. 이유는 C 가 b-hub · upload-server · 사용자 서버 3곳 배포 + 백필을 요구하고, 변형 키 규칙(`{assetId}.webp` 고정 검증)을 바꿔 소비자 계약(`consumer-contracts.md` 1.6, upload-server 응답 `{ success, url }`)을 건드리기 때문이다.

### 4.5 OG 썸네일

**구조**(`HUB/route/blog/thumbnail.ts` 216줄, `service/shared/image-generator.ts`, `font-loader.ts`)

- 라우트 `GET /api/blog/posts/:id/thumbnail`(`createThumbnailRoute`, `route/index.ts:185-192` 에서 `/blog/posts` 에 **두 번째** 마운트). `getByIdWithoutView(id)`(`:92`) → 제목 · 카테고리명 · 첫 태그 → satori 요소 트리(손으로 쓴 `{type, props}` 객체, `:126-201`; `hono/jsx` 가 아님) → `imageGenerator.generate`(`satori` → `Resvg` WASM → PNG) → 응답. 1200×630(`:62-63`), 배경 `#0a0a0a` + 25×13 격자 불투명도(`:17-60`), 제목 80px · 900(`fontWeight: 900` 이지만 로드된 웨이트는 400/700 뿐), 우하단 `HYUNSEOK`.
- 폰트: `fontLoader.load('Noto Sans KR', 400|700)`(`:106`). `font-loader.ts:23-47` 이 `@fontsource/noto-sans-kr/files/noto-sans-kr-korean-{w}-normal.woff` **한 파일만** 읽고, 없으면 Google Fonts 를 8초 타임아웃으로 받고, 마지막에 Inter 로 폴백. `node_modules/@fontsource/noto-sans-kr/files/` 에는 `latin`·`latin-ext`·숫자 이름 서브셋 등이 따로 있다(디렉터리 목록 확인). `korean` 서브셋이 라틴 글리프를 포함하는지는 **미확인**이므로 영문 제목("Next.js") 렌더가 깨지는지 실제 렌더로 확인해야 한다. 일본어 · 한자 제목은 서브셋이 달라 글리프가 없을 수 있다(미확인).
- 캐시: 라우트 팩토리당 인메모리 LRU 20건 · 1시간(`:64-67,79`), 키는 `sha256([title, category, tag])` 앞 16자(게시글 id 아님). 응답 `Cache-Control: public, max-age=2592000, immutable`(`:64`). **`CDN-Cache-Control` 이 없다** — 같은 파이프라인의 배지는 `Cache-Control` 과 `CDN-Cache-Control` 을 모두 보낸다(`route/badge.ts:142-143`, 4차 배치 `96ffc2a`). Vercel 엣지가 `Cache-Control: public, max-age` 만으로 함수 응답을 캐시하는지는 **미확인**.
- 공개 필터 없음: 미발행 · 숨김 · 예약 글의 제목 · 카테고리가 담긴 이미지를 id 만 알면 받는다(`HUB/docs/domains/blog.md` "썸네일" 절도 이를 명시). 없는 id 는 JSON 404(`BLOG_POST_NOT_FOUND`)이므로 이미지 요청에 JSON 이 돌아온다.

**디자인 변경 범위**

| 변경                                    | 위치                                                                                                                                                                                                                                                                         | 비고                                                                                                                                                                                                                                                                                          |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 새 디자인(Sharpening 톤)                | `route/blog/thumbnail.ts:77-216` 의 `element` 트리와 상수만                                                                                                                                                                                                                  | 라우트 시그니처 · 응답 헤더 불변이면 소비자 영향 없음                                                                                                                                                                                                                                         |
| 공개 필터                               | 라우트에서 `postService.getByIdWithoutView(id, { publicOnly })` 로 확장 + 서비스 `publicOnly` 에 예약 판정 포함. 관리자 미리보기는 세션이 필요하나 이 라우트는 `getSession` 의존이 없음(`ThumbnailRouteDeps` `:11-15`, `route/index.ts:186-191`) → deps 에 `getSession` 추가 | 크롤러는 쿠키가 없으므로 비공개는 404. 소셜 크롤러는 404 를 캐시할 수 있으므로 **bblog 가 공개되기 전에는 og:image URL 을 내지 않아야 한다**(예약 글은 페이지 자체가 404 이므로 해당 없음)                                                                                                    |
| 캐시 무효화                             | 현재 URL 이 글 id 만이라 제목을 고쳐도 `immutable` 30일 캐시가 남는다                                                                                                                                                                                                        | URL 에 버전 쿼리(`?v=<updatedAt epoch 초>`)를 bblog 가 붙이고, 라우트는 쿼리를 무시해도 CDN · 크롤러는 URL 단위로 캐시하므로 효과가 있다. `v` 는 `updated_at` 이 아닌 "OG 에 영향을 주는 필드(제목 · 카테고리 · 첫 태그)" 해시가 낫다. 자동 저장(작업본)은 `updated_at` 을 안 건드리므로 안정 |
| 사이트 공용 OG(홈 · 목록 · 도구 · 로그) | 새 라우트 또는 `thumbnail.ts` 의 쿼리 모드                                                                                                                                                                                                                                   | **임의 텍스트를 그려 주는 공개 엔드포인트는 만들지 않는다**(CPU · 남용). 고정 종류 enum(`home` · `article` · `tools` · `log`) 또는 정적 PNG 를 `public/` 에 둔다(현재 `public/` 은 `favicon.ico` 와 아이콘 SVG 뿐, `page/home.tsx` 가 `Bun.file` 로 서빙하는 선례)                            |
| description                             | OG 이미지에는 불필요. 메타 `description` 은 API-01 의 `excerpt` 로 bblog 가                                                                                                                                                                                                  | —                                                                                                                                                                                                                                                                                             |
| 글꼴 · 언어                             | `font-loader.ts` `LOCAL_FONTS`/`getFontFilePath`: `korean` 과 `latin` 서브셋을 둘 다 로드해 같은 family 로 전달해야 할 수 있음. satori 가 같은 이름의 여러 폰트를 글리프 단위 폴백하는지는 **미확인** → 구현 시 실제 렌더 확인                                               | —                                                                                                                                                                                                                                                                                             |
| 에러                                    | 이미지 요청 실패 시 JSON 대신 기본 이미지 반환 여부                                                                                                                                                                                                                          | 정책 결정(소셜 크롤러 UX)                                                                                                                                                                                                                                                                     |

테스트: `tests/route/blog/thumbnail.test.ts`(134줄: 렌더 캐시 히트 · 폰트 실패 시 미캐시 · `fontLoader.load` mock). 공개 필터 추가 시 `deps.postService.getByIdWithoutView` mock 의 시그니처(`(id)` 만 받음)를 갱신해야 한다.

### 4.6 사이트맵 · 피드 · llms.txt 용 경량 조회

- 지금 bblog 사이트맵은 `GET /posts?limit=100&isPublished=true&isHide=false` 를 호출한다(`consumer-contracts.md` 1.2, `BB/app/sitemap.ts:5`, `BB/entities/post.ts:32-38`). **limit 상한 100**(`dto/blog/post.ts:5`)이라 101번째 글부터 누락되고, 응답마다 `description` 전문이 실린다(`compose/blog.ts:27`).
- 필요 필드: `postId`, `title`, `categoryId`/`categoryName`, `publishedAt`, `updatedAt`, `excerpt`(llms.txt · 피드 요약), 태그(선택). 피드 본문 전문이 필요하면 최근 N건만 `view=full`.
- 재사용: `getPostList` 의 조건 · 정렬을 그대로 쓰되 `description` 을 select 하지 않는 변형이 필요하다. `view=summary` 를 구현할 때(API-01) 한 번에 해결된다: summary 는 `excerpt`/`readingMinutes` 계산을 위해 DB 에서는 본문을 읽고(페이지당 ≤100행, 현행과 같은 전송량) JS 에서 계산해 응답에서만 뺀다. 사이트맵 전용으로는 본문이 필요 없으므로 별도 select(`LEFT(description, N)` 제외)가 낫다.
- **제안 엔드포인트** `GET /api/blog/posts/feed`(공개, 페이지네이션 없음 또는 `limit` 상한 별도, 예 5000). 공개 조건 동일. 응답: `{ posts: [{ postId, title, categoryName, publishedAt, updatedAt, excerpt }] }`. **라우트 등록 순서 주의**(5.4절): `createPostRoute` 의 `/:id`(`route/blog/post.ts:42`)가 먼저 등록돼 있고 핸들러가 `Number('feed')` → NaN → `BLOG_POST_NOT_FOUND` 로 응답하므로 `/feed` 는 **`/:id` 보다 위에** 선언해야 한다.
- `llms.txt`/`llms-full.txt` · RSS 는 bblog 가 위 응답으로 생성(b-hub 에 변경 없음). 예약 글 누출 방지는 공개 조건 헬퍼가 보장.

### 4.7 API-01 ~ 09 의 구현 수준 구체화

공통 전제: 공개 조건 `createPublicPostCondition(now)`(5.2절)와 `PostDetail` 타입 확장(`status`, `publishedAt`, `commentCount`, `excerpt`, `readingMinutes`) 을 먼저 만든다. `service/domain/blog/post.ts:3-17` 의 `PostDetail` · `PostServiceDb` 타입에 필드가 추가된다. `postResponseSchema`(`dto/blog/post.ts:46-60`)는 응답 Zod 로 쓰이지 않는(02 §2) 참고용 스키마이지만 함께 갱신해 둔다.

| API                           | 바뀌는 함수 · 쿼리                                                                                                                                                                                                                                                           | 구체                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 01 요약 필드 · `view=summary` | `dto/blog/post.ts` `postListQuerySchema` 에 `view: z.enum(['full','summary']).default('full')`; `compose getPostList :18-67` 은 `description` 을 계속 select(JS 에서 계산); 서비스 `list()`(`:61-79`)가 `excerpt`/`readingMinutes` 를 붙이고 `summary` 면 `description` 제거 | 새 `lib/markdown-text.ts` `stripMarkdown`(코드 펜스 · 이미지 · 링크 URL · 헤딩 기호 제거; 기존 `service/shared/markdown.ts` 는 HTML 새니타이즈라 재사용 불가, 02 §9.1 A). 분당 글자 수 500 은 상수. 상세(`getById`)에도 같은 필드. `tests/lib/markdown-text.test.ts` 신규                                                                                                                                                                                                                                                             |
| 02 글 수                      | `categoryDb.getCategoryList :515-517` → `postCount`; `tagDb.getTagList :526-528` → `postCount`                                                                                                                                                                               | 카테고리: `LEFT JOIN` 으로 공개 글 수(`createPublicPostCondition` 사용) 집계 또는 상관 서브쿼리(태그 표현식 `:10-13` 선례). 태그: `post_tags` ⨝ `posts` 공개 조건. `isHide=false` 카테고리 필터 유지(계약). `categoryDb`/`tagDb` 는 서비스가 아니고 라우트가 `deps.db` 로 받으므로 라우트 테스트(`tests/route/blog/category.test.ts`)의 mock 도 갱신                                                                                                                                                                                  |
| 03 다중 태그                  | `dto/blog/post.ts` `tagIds`(콤마 문자열 · 반복 파라미터 둘 다 받아 배열로, 최대 10), `tagMatch: 'any'                                                                                                                                                                        | 'all'`; `compose :45-48`의`leftJoin(postTags)`+`eq(tagId)`를`EXISTS` 로 교체하고 COUNT 쿼리의 조인(`:61`)도 제거                                                                                                                                                                                                                                                                                                                                                                                                                      | `any`: `EXISTS(SELECT 1 FROM post_tags WHERE postId = posts.postId AND tagId IN (...))`; `all`: `(SELECT COUNT(DISTINCT tagId) FROM post_tags WHERE postId=posts.postId AND tagId IN (...)) = n`. 선례 `page/admin/db.ts:396-399`. 기존 `tagId` 는 `tagIds` 에 합쳐 유지. `(postId, tagId)` unique 가 있어 EXISTS 가 효율적 |
| 04 검색 범위                  | `compose :43` `like(posts.title, ...)` 를 `or(title LIKE, description LIKE, EXISTS(태그명 LIKE))`                                                                                                                                                                            | 이스케이프 `escapeLikePattern` 재사용. 선례: admin 은 이미 제목+본문 검색(`page/admin/db.ts:394`). 본문 LIKE 는 전체 스캔 → 행 수 미확인. 규모가 크면 FULLTEXT ngram(스크립트 선례 `scripts/mail-fulltext-index.ts`, `db:push` 미관리) 로 2단계                                                                                                                                                                                                                                                                                       |
| 05 이전 · 다음                | `service getById :81-87` 이 `{ post, prev, next }`; `compose` 에 `getAdjacentPosts(postId, key)`                                                                                                                                                                             | 정렬 기준 `(published_at, postId)` 로 확정(4.2): 이전(더 오래된) = `public AND (published_at < c OR (published_at = c AND postId < id)) ORDER BY published_at DESC, postId DESC LIMIT 1`, 다음은 반대. 반드시 공개 조건 포함(예약 · 초안이 이웃으로 노출되면 누출). `getById` 가 admin 미리보기용 `publicOnly=false` 일 때도 이웃은 공개 글 기준. 응답 `data: { post, prev, next }` — 기존 `data.post` 불변(추가형, `route/blog/post.ts:60`)                                                                                          |
| 06 생성 플래그                | `dto/blog/post.ts` `postCreateSchema`(`:27-33`)에 `isNotice`·`isHide`·`isComment`(기본 false/false/true); 서비스 `create :91-99` · `PostServiceDb.insertPost :32-38` · `compose insertPost :101-121` 의 values 에 추가                                                       | 컬럼 기본값(`schema.ts:140-142`)과 일치. `postUpdateSchema` 는 이미 가짐                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| 07 비밀 댓글 원문             | `route/blog/comment.ts:19-32` 가 `getSession` 으로 `{ userId, isAdmin }` 를 서비스에 전달; `service/domain/blog/comment.ts:29-31 listByPostId(postId, viewer)`; **마스킹을 compose(`:198`) 에서 서비스로 이동**                                                              | compose 는 원문 + `isHide` 반환, 서비스가 `viewer` 가 작성자 · admin 이 아니면 `comment: ''`. 영향: `tests/compose/blog.test.ts`(마스킹 단언이 있다면 이동), `tests/service/domain/blog/comment.test.ts`, `tests/route/blog/comment.test.ts`. 응답 모양 불변. 응답이 보는 사람에 따라 달라지므로 b-hub 는 헤더를 붙이지 않는 현행 유지(Vercel 은 쿠키 없는 GET 도 캐시하지 않음; 미확인) — bblog 서버 렌더는 쿠키 없이 마스킹 버전을 받아야 ISR 에 개인 정보가 새지 않는다. admin JSON(`adminDb.getAllComments :567-589`)은 이미 원문 |
| 08 댓글 수                    | `getPostList`/`getPostById` select 에 `commentCount: sql<number>\`(SELECT COUNT(*) FROM ${comments} WHERE ${comments.postId} = ${posts.postId})\``                                                                                                                           | `idx_comments_post_created(postId, created_at)` 의 접두를 사용. 숨김(비밀) 댓글 포함(화면 요구)                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| 09 로그 이미지 순서           | `compose :322` `orderBy(messageImages.messageId, messageImages.imageId)` → `messageId, (order IS NULL), order, imageId`; `getMessageById :419-429` 는 정렬 자체가 없어 같은 정렬 추가                                                                                        | 과거 행 `order` 가 NULL 인지는 미확인(저장은 `insertMessage :380-386` 이 `order: index` 를 넣음). 기존 `tests/compose/blog.test.ts` 의 정렬 단언 갱신. 감사 문서가 "UUID 순서" 를 계약으로 고정했던 항목(`HUB/docs/domains/blog.md` "피드 이미지 순서")이라 의도적 변경으로 `consumer-contracts.md` 갱신 필요                                                                                                                                                                                                                         |
| 10 발행일                     | 4.2                                                                                                                                                                                                                                                                          | —                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

---

## 5. 공개 판정 · 인증 · 라우트 등록

### 5.1 `isPublished=false` 의 현재 쓰임(요약)

초안 겸 비공개 보관. 비admin 에게는 목록 · 상세에서 숨고(5.2절), admin 에게는 파라미터로 보인다. 숨김(`isHide`)은 공개 글의 목록 제외 플래그이고 상세 직접 접근도 막는다(`service/domain/blog/post.ts:84` `!post.isPublished || post.isHide` → 404). 따라서 "초안 · 예약 · 공개 + 숨김" 모델은 현 구조의 자연스러운 확장이다.

### 5.2 공개 판정 지점 전수(코드 위치)

| #   | 위치                                                            | 현재                                                                                            | 예약 · 초안 반영 시                                                                                                                                       |
| --- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `route/blog/post.ts:29-31` 목록                                 | 비admin 이면 `isPublished:true, isHide:false` 덮어씀                                            | `publicOnly` 로 교체. 서비스 → compose 가 `createPublicPostCondition(now)` 적용. admin 은 `status` 필터 신규                                              |
| 2   | `compose/blog.ts:49-50` `getPostList` 조건                      | 전달받은 boolean 을 그대로 `eq`                                                                 | 공개 조건 헬퍼 + `now` 파라미터. COUNT 쿼리 `:57-62` 도 같은 조건(이미 같은 `conditions` 재사용)                                                          |
| 3   | `route/blog/post.ts:57` + `service/domain/blog/post.ts:84` 상세 | JS 로 `!isPublished                                                                             |                                                                                                                                                           | isHide` | `publishedAt > now` 추가(JS `Date` 비교) |
| 4   | 조회수 `post.ts:85`                                             | 공개 필터 통과 후에만 증가                                                                      | 변경 없음(비공개는 증가 안 함 유지). admin 미리보기는 `publicOnly=false` 인데도 `incrementViews` 가 실행됨(`:85` 가 옵션과 무관) — 기존 동작              |
| 5   | 검색(`keyword`)                                                 | 3과 같은 `getPostList`                                                                          | API-04 확장 시 EXISTS 서브쿼리도 공개 글만 대상(태그 EXISTS 는 글 자체 조건이 이미 걸려 있음)                                                             |
| 6   | 글 수(API-02)                                                   | 없음                                                                                            | 신규 쿼리에 공개 조건 필수                                                                                                                                |
| 7   | 이전 · 다음(API-05)                                             | 없음                                                                                            | 신규 쿼리에 공개 조건 필수(5절 05 행)                                                                                                                     |
| 8   | 썸네일 `route/blog/thumbnail.ts:92`                             | **필터 없음**                                                                                   | `publicOnly` 추가(4.5절)                                                                                                                                  |
| 9   | 댓글 작성 `compose/blog.ts:167-174` `getPostCommentFlag`        | `isComment` 만 조회                                                                             | 글의 공개 여부도 확인(비공개 글에 댓글이 달리면 안 됨). 비공개면 `post_not_found` 로 취급                                                                 |
| 10  | 댓글 목록 `compose/blog.ts:176-200`                             | **글 상태를 보지 않음**(`postId` 만으로 조회)                                                   | 비공개 글이면 빈 배열 또는 404(admin 제외). 현재는 댓글이 없으므로 데이터 누출은 없으나 9번과 함께 닫는다                                                 |
| 11  | admin JSON `compose/blog.ts:551-566` `getAllPosts`              | 전체(본문 제외)                                                                                 | 변경 없음(admin 전용) + `status`/`publishedAt`/`hasDraft` 필드 추가                                                                                       |
| 12  | admin SSR `page/admin/db.ts:381-446`                            | `listPosts` 의 `published` y/n 필터, `togglePostFlag(isPublished)` 가 값을 뒤집음, `deletePost` | 토글이 `isPublished` 를 true 로 만들 때 `published_at` 설정(없으면 안 보임, fail-closed). 목록 `status` 컬럼 · 필터. `deletePost` 는 cascade 로 변경 없음 |
| 13  | SSR 대시보드 `page/admin/db.ts:59,90`, `dashboard.tsx:29`       | `posts` 총수                                                                                    | 의미 변경 없음(필요 시 초안 · 예약 개수 추가)                                                                                                             |
| 14  | 사이트맵 · 피드 · llms                                          | `GET /posts` 재사용                                                                             | 신규 `GET /posts/feed` 도 같은 헬퍼(4.6절)                                                                                                                |

- **`createPublicPostCondition(now: Date)`** 제안: `and(eq(posts.isPublished, true), eq(posts.isHide, false), lte(posts.publishedAt, now))`. `lte` 는 `drizzle-orm` import 목록(`compose/blog.ts:1`)에 추가. `now` 는 호출 요청당 한 번(`new Date()`)만 만들어 목록 · COUNT 가 일관되게 한다. 인덱스: `idx_posts_public_published(isPublished, isHide, published_at)` 가 등치 · 등치 · 범위 + 정렬을 한 번에 지원.
- **프로덕션 순서 위험(재강조)**: 백필 전에 코드를 배포하면 `published_at` NULL 이라 모든 글이 사라진다. 순서는 3.4절. 보수적 대안은 조건을 `isPublished=true AND isHide=false AND (published_at IS NULL OR published_at <= now)` 로 두는 것이나, 이 경우 백필이 끝난 뒤 제거하는 정리 작업이 필요하고 NULL 이 예약으로 오해될 여지가 있어 권하지 않는다.
- 예약 시각이 되면 **공개 상태 필드를 쓰는 곳이 없어야** 한다: `status` 는 저장하지 않고 응답에서 파생한다(저장하면 cron 이 갱신해야 하는 이중 진실이 생김).
- 시각이 되기 전 새면 안 되는 경로 점검표: 목록(1,2) · 상세(3) · 검색(5) · 글 수(6) · 이전/다음(7) · 사이트맵/피드(14) · OG 이미지(8) · JSON-LD(bblog 가 상세 응답으로 생성하므로 3 이 막으면 자동) · 댓글(9,10) · 카테고리/태그 글 수(6).

### 5.3 cron · 무효화는 4.2절에 통합

### 5.4 세션과 admin 판정의 실제 코드 패턴

- `getSession`(`compose/shared.ts:41-52`): `auth.api.getSession({ headers })` → `{ user: { id, name, email, role, image } } | null`. admin = `role === 'admin'`. 라우트는 `deps.getSession` 을 주입받는다. 타입은 라우트마다 `(c: { req: { raw: { headers: Headers } } }) => Promise<{ user: { id: string; role: string | null } } | null>` 로 반복 선언(`route/blog/post.ts:13`).
- `withAuth`/`withAdmin` HOF(`lib/with-auth.ts:10-21`)가 있으나 **blog 라우트는 안 쓴다.** 세 가지 변형이 공존: ① 인라인 `getSession` + `role !== 'admin'`(`route/blog/post.ts:76-78`, `image.ts`, `message.ts`), ② 라우트 로컬 `requireAdmin` 클로저(`category.ts:27-32`, `tag.ts:26-31`, `admin.ts:62-67`), ③ HOF(logs). 새 blog 라우트는 같은 파일의 기존 패턴을 따르거나(문서 규칙) `withAdmin` 을 쓴다. 공개 라우트에서 admin 여부만 보는 패턴: `const session = await deps.getSession(c); const isAdmin = session?.user.role === 'admin'`(`route/blog/post.ts:29-30`).
- 서버 간 호출(bblog 서버 → b-hub): `BB/lib/api/client.ts:27-40` 이 `cookies().toString()` 을 `Cookie` 헤더로 전달하고, `serverFetchData` 가 `next: { revalidate, tags }` 를 붙인다(`consumer-contracts.md` 1.1). 세션 쿠키 `__Secure-better-auth.session_token`(프로덕션 `Domain=.gumyo.net`, `service/shared/auth-provider.ts:18,52-58`). CORS 는 브라우저 호출에만 관여: `middleware/index.ts:17-37` 가 `gumyo.net`/`hyns.dev` 서브도메인 Origin 만 반사 + `credentials: true`. **서버 간 호출은 Origin 헤더가 없어 CORS 와 무관**하다. 프리뷰 도메인(`*.vercel.app`)은 CORS · trustedOrigins 밖(04 §4.5, 추론).
- **보는 사람마다 응답이 달라지는 엔드포인트**: 목록 · 상세(admin 이면 비공개 포함) · 댓글(API-07 후). bblog 서버가 쿠키를 실어 호출하면 `next: { revalidate }` 캐시 키에 쿠키가 포함되지 않아 **관리자 응답이 공개 ISR 캐시에 들어갈 위험**이 있다. 기존 `route/blog/post.ts:29-31` 에서도 같은 구조적 위험이 있으므로(`01-bblog-inventory.md:190`), bblog 가 공개 렌더용 호출은 쿠키를 싣지 않는 것이 안전하다(bblog 구현 문서 소관).
- 라우트 등록 순서: Hono 는 등록 순서대로 매칭하고 `route/blog/post.ts` 의 `GET /:id`(`:42`)가 `Number(c.req.param('id'))` NaN → `BLOG_POST_NOT_FOUND` 를 던지므로, `/feed` · `/publish-due` 같은 정적 경로는 **`/:id` 보다 먼저** 선언해야 한다. 썸네일 라우트가 별도 팩토리(`/blog/posts` 두 번째 마운트, `route/index.ts:134-140,185-192`)로 `/:id/thumbnail` 을 처리하는 것은 경로 깊이가 달라 충돌 없음.

### 5.5 결함 · 위험(새로 확인)

| 항목                         | 위치                                                     | 내용                                                                                                                                                                                                                                                                                                             |
| ---------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 프로필 공개 응답에 이메일    | `route/blog/message.ts:35-51`, `compose/blog.ts:255-268` | `GET /api/blog/messages/user/:userId/profile` 이 인증 없이 `email` 을 돌려준다. bblog 시안(JSON-LD · 소유자 정보)이 이를 가져다 쓰지 않도록 주의. 응답에서 제거하면 소비자 계약 변경(`BB/widgets/log/log-page-info.tsx` 가 `email` 을 읽으나 렌더되지 않는 휴면 코드, `consumer-contracts.md` 1.7) → 사용자 결정 |
| `views` 증가                 | `service/domain/blog/post.ts:85`                         | 상세를 서버가 조회할 때마다 +1(ISR 재생성 · 크롤러 포함). 중복 방지 없음. 조회수를 화면에 쓰지 않으면 영향 낮음                                                                                                                                                                                                  |
| 응답 Zod 스키마 미사용       | `dto/blog/post.ts:46-60`                                 | OpenAPI 에만 쓰일 수 있고 라우트는 `resolver` 를 안 씀. 새 필드를 넣어도 런타임 검증이 없어 누락을 tsc 만 잡음                                                                                                                                                                                                   |
| 댓글 `update` 의 `not_owner` | `route/blog/comment.ts:77`                               | 비소유자도 `BLOG_COMMENT_NOT_FOUND`(404)로 변환. admin 이 남의 댓글을 `PATCH /comments/:id` 로 못 고침(admin 라우트 별도)                                                                                                                                                                                        |
| 카테고리 삭제 불가           | `schema.ts:131-133`                                      | FK `onDelete` 미지정. 글이 있는 카테고리는 삭제 불가. `categoryId` NULL 허용과 무관                                                                                                                                                                                                                              |
| 이미지 목록의 의미           | `compose/blog.ts:481-506`                                | "메시지에 안 쓰인 에셋". 본문 사용 여부를 모름. 본문 연결(4.4절)을 만들면 정리 기능의 기반이 됨                                                                                                                                                                                                                  |

---

## 6. 소비자 계약(`HUB/docs/reference/consumer-contracts.md`)과의 충돌 지점

계약 문서의 불변 조건(`:24-35`): 성공 봉투 · 목록 봉투 · 오류 봉투 모양 유지, Zod 검증 실패 400 형태 유지, 상한을 내리지 않음. bblog 절은 `:314-440`.

| 이번 변경                                                                                                                                        | 충돌 여부                                                                                                                                                                                               | 처리                                                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| 응답에 필드 추가(`publishedAt` · `status` · `excerpt` · `readingMinutes` · `commentCount` · `postCount` · `prev`/`next` · `images` · `hasDraft`) | 추가형이라 호환. `data.post` 는 그대로, `prev`/`next` 는 형제 키                                                                                                                                        | 문서에 필드 목록 추가                                                                                        |
| `categoryId` NULL 허용                                                                                                                           | 초안 · admin 응답에서만 `categoryId: null`. 공개 응답은 non-null 유지. bblog 편집 화면(`BB/entities/post.client.ts:42-46` 이 `categoryId` 를 읽음)이 null 을 처리하는지 **미확인** → bblog 구현 때 처리 | 문서에 "초안은 null 가능" 기재                                                                               |
| 목록 정렬 `created_at` → `published_at`                                                                                                          | **관측 가능한 동작 변화.** 오래전 작성 후 늦게 발행한 글의 순서가 바뀐다. 계약 문서 1.2 가 "createdAt · postId desc" 를 기술                                                                            | 사용자 승인 필요(04 가 별도 결정으로 남긴 항목). 승인 시 `consumer-contracts.md` 1.2 의 정렬 문장 갱신       |
| 검색 범위 확장(04)                                                                                                                               | 결과가 넓어짐(필드 · 상태 불변)                                                                                                                                                                         | 04 에서 이미 승인                                                                                            |
| 썸네일 비공개 → 404                                                                                                                              | 계약 1.3 "인증 없음, image/png" 와 충돌하는 것은 비공개 글뿐                                                                                                                                            | 문서에 기재. 공개 글은 불변                                                                                  |
| 썸네일 URL 에 `?v=`                                                                                                                              | 쿼리를 무시하므로 호환                                                                                                                                                                                  | 문서에 기재                                                                                                  |
| 댓글 비밀 원문(07)                                                                                                                               | 응답 모양 불변, 값 규칙 변경(`consumer-contracts.md:389` 의 "isHide 댓글 본문 `''` 마스킹" 을 "비소유자 기준"으로)                                                                                      | 04 §4.2 API-07 이 "계약 문서를 먼저 갱신" 하라고 명시                                                        |
| 메시지 이미지 순서(09)                                                                                                                           | 감사 계약이 UUID 순서를 고정(`domains/blog.md` 함정 절)했던 것을 의도적으로 뒤집음                                                                                                                      | 04 승인. 문서에 "작성 순서" 로 갱신                                                                          |
| 생성 DTO 완화(초안)                                                                                                                              | 기존 요청은 그대로 통과(필수 필드를 가진 요청은 유효). `isPublished:false` + 빈 값이 이제 통과                                                                                                          | 호환(관대해짐). 발행 시 엄격 검증 유지                                                                       |
| `POST /posts` 응답 `{ postId }`                                                                                                                  | 변경 없음                                                                                                                                                                                               | —                                                                                                            |
| 새 엔드포인트(`/draft`, `/feed`, `/tools`, `/publish-due`)                                                                                       | 기존 계약 무관                                                                                                                                                                                          | `api-endpoints.md` 카운트 갱신                                                                               |
| `PUT /posts/:id` 의 `isPublished` 의미                                                                                                           | `isPublished:true` + `publishedAt` 미래 = 예약. `publishedAt` 없으면 즉시                                                                                                                               | 의미 확장. 기존 bblog 클라이언트의 `isPublished:true` 는 `published_at = now` 로 처리(미지정 시 서버가 채움) |
| 에러 코드 신설(충돌 409 등)                                                                                                                      | 기존 코드 삭제 · 변경 없음                                                                                                                                                                              | 상한 · 상태 코드 계약 유지                                                                                   |
| Zod 400 형식                                                                                                                                     | 유지                                                                                                                                                                                                    | 새 DTO 도 같은 `validator` 를 쓰므로 자동                                                                    |

갱신 순서: 코드 변경 전에 `consumer-contracts.md` 의 해당 절을 대조 → 코드 → 같은 변경 안에서 문서(§1.3 표). 문서 기준 블록(`> 기준:`)의 날짜 · 커밋을 갱신한다.

---

## 7. 테스트 위치와 작성 방식

규칙: `HUB/docs/testing.md` §4~6. 모든 테스트는 DB · 네트워크 없이 mock 으로 돈다. `describe` = 대상 · 라우트(`METHOD /path`), `test` = 한국어 문장. `mock(() => Promise.resolve(...))`, `toHaveBeenCalledWith`, `rejects.toMatchObject`. `spyOn` · 가짜 타이머 · `jest.*` 미사용 규칙(`testing.md` §5) — **예약 시각 테스트는 `now` 를 인자로 주입하거나 `Date` 값을 고정해 쓰고 `setSystemTime` 을 쓰지 않는다.** 코드에서도 `Date.now()` 를 직접 쓰기보다 서비스가 `now: () => Date` 를 의존성으로 받는 편이 테스트하기 쉽다(선례: `blogImageService` 의 `generateId` 주입).

| 대상         | 위치                                                     | 방식                                                                                                                                                                                                                                                                                       | 기존 예                       |
| ------------ | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------- |
| DTO          | `tests/dto/blog/post.test.ts`                            | `.parse()` 기본값 · 강제변환 · 위반 `toThrow`                                                                                                                                                                                                                                              | `tests/dto/blog/post.test.ts` |
| 서비스       | `tests/service/domain/blog/post.test.ts`(328줄)          | `createPostService({ db: mockDb })`, 호출 인자 검증, `null` 경로                                                                                                                                                                                                                           | `:20-47`                      |
| 라우트       | `tests/route/blog/post.test.ts`(251줄)                   | `new Hono()` 에 팩토리 마운트 + `app.request()`, `getSession` mock 으로 401/403, 상태 · 봉투 단언                                                                                                                                                                                          | `:15-36`                      |
| compose 쿼리 | `tests/compose/blog.test.ts`(435줄)                      | ① fake chain(`createQueryChain` `:92-110` — `select/from/leftJoin/where/orderBy/limit/offset/$dynamic` 체인이 `then` 으로 rows 반환), ② **`drizzle-orm/mysql-proxy` 로 SQL 문자열 · 파라미터 캡처**(`createRecordingCompose` `:157-` — `queries.push({ sql, params })`, 동시 실행 수 측정) | `:157-200`                    |
| 스키마       | `tests/db/schema.test.ts`                                | `getTableConfig(table).indexes`/`uniqueConstraints` 단언(`:34-36` posts 인덱스)                                                                                                                                                                                                            | 새 인덱스 · 테이블 단언 추가  |
| lib 유틸     | `tests/lib/<name>.test.ts`                               | 입출력 직접                                                                                                                                                                                                                                                                                | `tests/lib/sql-utils.test.ts` |
| cron 인증    | `tests/lib/cron-auth.test.ts`, 라우트는 `tests/route/**` | 헤더 2종, 불일치 401                                                                                                                                                                                                                                                                       | —                             |
| SSR 어드민   | `tests/page/admin/blog.test.ts` + `helpers.ts`           | `stubAdminDb` + `sessionOf`, GET HTML 포함 · POST 303                                                                                                                                                                                                                                      | `admin-page.md` §8            |
| 썸네일       | `tests/route/blog/thumbnail.test.ts`                     | `fontLoader.load` mock, 캐시 히트 · 폰트 실패 미캐시                                                                                                                                                                                                                                       | `:19-40`                      |

- **예약 판정의 SQL 단언**: `createRecordingCompose` 로 `getPostList` 의 SQL 에 `published_at <=` 와 바인딩 값(요청 시각)이 들어갔는지 확인한다. 이것이 "예약 글이 새지 않는다"의 가장 직접적인 compose 수준 증거다.
- **누출 경로 회귀 테스트**(5.2절 표 14곳 각각): 서비스 수준에서 `publishedAt` 이 미래인 mock 행이 비admin 에게 `null`/제외인지, admin 에게는 보이는지 — 지점별 1건 이상.
- 실행: `bun test tests/route/blog tests/service/domain/blog tests/compose/blog.test.ts tests/dto/blog tests/db`, 전체 `bun test`. `tests/` 는 `tsconfig.json` `exclude` 라 `tsc --noEmit` 이 테스트 파일을 검사하지 않는다 → 테스트의 타입 오류는 `bun test` 로만 드러남.
- 코드 컨벤션이 테스트에도 적용된다: `throw new Error` 금지(훅이 막음, `HANDOFF.md` §5) → `Promise.reject(createAppError(...))` 또는 reject mock. 단 기존 `tests/compose/blog.test.ts:18,26` 처럼 fake DB 가 `throw new Error` 를 쓰는 선례도 있다.

---

## 8. 테스트 기준선(실측)

| 명령                | 결과                                                          |
| ------------------- | ------------------------------------------------------------- |
| `bunx tsc --noEmit` | 출력 없음(오류 0), 약 8초                                     |
| `bun test`          | **3577 pass, 0 fail, 8693 expect() calls, 253 파일, 30.41초** |

- 콘솔의 `Gmail API error 4xx/5xx` 는 에러 경로를 의도적으로 트리거하는 케이스의 SUT 로그이며 실패가 아니다(`testing.md` §3).
- 이 수치는 `HUB/docs/PROCESS.md` g항(2026-12-13: "전체 3577 통과 0 실패")과 일치한다. `testing.md`(3427)와 `pre-merge-checklist.md`(182 파일 2268)는 낡았다.
- 작업 종료 시 비교 기준: pass 가 3577 이상 · fail 0 · tsc 0.

---

## 9. Git · 배포 · 커밋 규칙

| 항목                        | 값                                                                                                                                                                                                                                 | 근거                                                                        |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| 기본 브랜치                 | `dev`(`origin/HEAD → origin/dev`)                                                                                                                                                                                                  | `git symbolic-ref refs/remotes/origin/HEAD`                                 |
| 현재 체크아웃               | `feat/mail-account-order`(= `origin/dev` 와 같은 커밋 `c947155`)                                                                                                                                                                   | `git rev-parse`                                                             |
| 배포                        | `dev` 에 푸시하면 Vercel 이 자동 배포(`PROCESS.md` g항: "dev 에 fast-forward 푸시 → Vercel 자동 배포 반영 확인"). 프로덕션 DB 는 사용자가 `db:push` 를 먼저 실행                                                                   | `HUB/docs/PROCESS.md` g항, `HUB/docs/deploy.md` §1                          |
| 새 브랜치                   | 사용자 지시: `origin/dev` 에서 분기. 이름 규칙 `<type>/<요약>` kebab-case(전역 규칙). 레포 선례: `feat/mail-account-order`, `fix/audit-batch*`, `docs/*`                                                                           | `git branch -a`                                                             |
| 배치 흐름 선례              | 직전 배치 브랜치에서 분기, 도메인별 Conventional Commit 분리, 마지막에 `dev` fast-forward                                                                                                                                          | `HANDOFF.md` §4                                                             |
| 커밋 형식                   | Conventional Commits, **type 영어 소문자 + 설명 한국어 명사형**, scope 사용(`fix(mail):`, `perf(blog):`, `feat(mail):`, `docs:`, `chore(deps):`). 최근 30건이 전부 이 형식                                                         | `git log --oneline -30`                                                     |
| author                      | `Hyunseok Byun <gumyoincirno@gmail.com>` 단독. `Co-Authored-By` · AI 트레일러 금지                                                                                                                                                 | `git config`, `AGENTS.md`, `HANDOFF.md` §5                                  |
| 사용자 요청 전 commit/push  | **금지**(레포 AGENTS.md). 단 이번 워크플로의 메인 세션 지시가 "bblog 는 style/sharpening, b-hub 는 origin/dev 에서 새 브랜치"이므로 커밋 시점은 메인 세션이 사용자 지시에 따라 정한다                                              | `AGENTS.md` "절대 규칙", `docs/quality-assurance/pre-merge-checklist.md` §9 |
| force push                  | 금지(전역 규칙)                                                                                                                                                                                                                    | —                                                                           |
| 문서 커밋                   | 코드 커밋과 분리하는 선례(`docs:` 커밋이 별도)                                                                                                                                                                                     | `git log`                                                                   |
| 머지 전 체크                | `docs/quality-assurance/pre-merge-checklist.md` 9항목(tsc · test · prettier · 컨벤션 · DB push · 시크릿 · 문서 · PROCESS · 커밋)                                                                                                   | 같은 문서                                                                   |
| 컨벤션 추가                 | arrow only, 반환 타입 미명시, any/unknown 금지(`Record<string, unknown>` · `z.unknown()` 은 기존 관례), 코드 주석 금지(JSDoc 영어만), named export(default 는 `index.ts` · `drizzle.config.ts`), `new Error` 금지, 매직넘버 상수화 | `HUB/AGENTS.md`, `HANDOFF.md` §5                                            |
| 에이전트 도구 규칙(HANDOFF) | 권한 프롬프트를 싫어하므로 Read/Grep/Glob 우선, Bash 는 `bun test <경로>` · `bunx prettier` · `bunx tsc --noEmit` · `git status --short` 형태 위주                                                                                 | `HANDOFF.md` §5                                                             |

---

## 10. 구현 순서 제안(b-hub)

1. 스키마(`posts.published_at`, `posts.categoryId` NULL 허용, `post_drafts`, `site_tools`, `idx_posts_public_published`) + `tests/db/schema.test.ts` → **사용자에게 `db:generate` 결과 확인 후 `db:push` 요청**(추가형).
2. 백필 스크립트 `scripts/backfill-post-published-at.ts`(`--dry-run`) + 시드 `scripts/seed-site-tools.ts` → 사용자 실행.
3. 공개 조건 헬퍼 + `PostDetail`/응답 필드(`publishedAt`, `status`) + 5.2절 14곳 + 테스트(누출 회귀).
4. API-01/03/04/05/06/08(목록 · 상세) → API-02 · 07 · 09.
5. 임시저장(`/draft` 계열 + 초안 검증 완화 + admin 필터).
6. 예약 발행 입력 경로(`publishedAt`) + (선택) `publish-due` cron + bblog 무효화 호출.
7. TOOLS(JSON API + SSR 어드민) · 이미지 크기 · `GET /posts/feed` · 썸네일(공개 필터 + 캐시 + 디자인).
8. 문서(1.3절 표) · `PROCESS.md` · 커밋 분리 · `dev` 반영은 사용자 확인 뒤.

사용자 결정이 필요한 항목: ① 목록 정렬 기준을 `published_at` 으로 바꿀지(6절), ② `description` 길이 상한과 `text` → `longtext`, ③ 프로필 응답의 `email` 제거, ④ cron 사용 가능 여부(Vercel 플랜 · 현재 활성 여부), ⑤ 이미지 변형 A/B/C, ⑥ 과거 시각 `publishedAt` 입력 정책.

---

## 11. 미확인 목록

- `db:generate` 가 만드는 실제 DDL(`categoryId` NULL 허용 시 FK 처리, 새 인덱스).
- DB 서버 `time_zone`, `posts` 행 수, `image_assets.r2_key` 의 실제 키 형태 · `width`/`height` NULL 비율, `message_images.order` NULL 여부.
- Vercel 플랜의 cron 최소 주기와 현재 cron 활성 여부, Vercel 엣지가 `Cache-Control: public, max-age` 만으로 함수 응답을 캐시하는지.
- `korean` 폰트 서브셋의 라틴 · 일본어 글리프 포함 여부, satori 의 같은 이름 다중 폰트 글리프 폴백 동작.
- upload-server 의 사용자 서버 배치 방식(`~/server` 사본인지), Cloudflare 이미지 변환 가능 여부.
- Drizzle MySQL 의 `FOR UPDATE` 지원 형태, 컬럼 간 대입 `set({ publishedAt: posts.createdAt })` 지원.
- bblog 편집 화면이 `categoryId: null` 을 처리하는지, ISR 이 `notFound()` 응답을 `revalidate` 기간 동안 캐시하는지(예약 글 URL 을 공개 전에 누가 요청한 경우).
- `lib/url-validator.ts` 가 TOOLS `href` 검증에 쓸 수 있는지(용도 미확인).
