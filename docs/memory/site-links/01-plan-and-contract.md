# 소개 · TOOLS 설정 화면과 DB 이전 (2026-12-17)

사용자 요청: "bblog 관리자일때, tools 설정을 바꾸고 저장하는 페이지도 있어야겠네", "소개 (about)부분도 db화가안되어있나? 확인해서 db 및 crud 가능하면 좋을듯".

## 1. 현황

- TOOLS: `site_tools` 테이블 + `GET /api/blog/tools`. 수정은 b-hub SSR 어드민 `/admin/blog/tools` 에만 있다.
- 소개: bblog `entities/owner.constant.ts` 의 `INFORMATION_LINKS`(깃허브 · 이력서 · 포트폴리오)와 `EMAIL_LINK` 상수. 푸터 ABOUT, 글 상세와 미리보기의 OwnerCard, JSON-LD `Person.sameAs`, `llms.txt` 소개가 쓴다.

## 2. 범위

- 옮기는 것: 소개 링크 목록(이름, 주소, 아이콘, 순서, 숨김).
- 옮기지 않는 것: 이름 · 직함 · 한 줄 소개 · 로그 상단 정보(직함 · 시작 · 위치) · 블로그 이름과 설명. 정적 메타와 OG 이미지가 쓰는 값이라 별도 결정이 필요하다.

## 3. DB (b-hub)

- `site_tools` 에 `section varchar(20) NOT NULL DEFAULT 'tools'` 추가. 값은 `lib/site-link-section.ts` 의 `SITE_LINK_SECTIONS = ['about', 'tools'] as const`. 추가형 변경 하나뿐이고 새 테이블은 만들지 않는다.
- 아이콘 허용 목록에 `github`, `paperclip` 추가.
- 소개 시드: `scripts/seed-site-tools.ts` 에 about 4건(`github` https://github.com/B-HS `github`, `resume` https://resume.gumyo.net `scroll-text`, `portfolio` https://pf.hyns.dev `paperclip`, `email` mailto:hs@gumyo.net `mail`)을 더한다. 멱등.
- 반영 순서: `db:push` -> b-hub 배포 -> 시드. 배포 전에 시드하면 옛 코드가 소개 링크를 TOOLS 로 내보낸다.

## 4. API 계약

```ts
type SiteLinkIcon = (typeof SITE_TOOL_ICONS)[number]
type SiteLink = { id: number; slug: string; label: string; href: string; icon: SiteLinkIcon; sortOrder: number }
type AdminSiteLink = SiteLink & { isHide: boolean }

GET /api/blog/site-links                (공개) -> { about: SiteLink[]; tools: SiteLink[] }   숨김 제외, 정렬 순서
GET /api/blog/admin/site-links          (admin) -> { about: AdminSiteLink[]; tools: AdminSiteLink[]; version: string }
PUT /api/blog/admin/site-links          (admin)
    요청 { version: string; about: SiteLinkInput[]; tools: SiteLinkInput[] }
    SiteLinkInput = { id: number | null; label: string; href: string; icon: SiteLinkIcon; isHide: boolean }
    응답 GET 과 같은 모양
```

- 응답 봉투는 기존 `successResponse`(`{ success, data }`).
- PUT 은 두 구역 전체를 한 번에 바꾼다. 트랜잭션 안에서 모든 행을 `FOR UPDATE` 로 읽고 `version` 이 다르면 409 `BLOG_SITE_LINK_CONFLICT`. 요청에 없는 행은 지우고, `id: null` 은 새로 만들고, 나머지는 고친다. `sort_order = (배열 순서 + 1) * 10`. 두 구역에 같은 id 가 두 번 나오면 400, DB 에 없는 id 면 409. 바뀌지 않은 행의 `updated_at` 은 그대로 둔다.
- `version`: 모든 행의 id · section · label · href · icon · sort_order · is_hide 로 만든 해시 문자열. 저장하지 않는 파생 값이다.
- `slug` 는 서버가 만든다(`{section}-{무작위 8자}`). 기존 행의 slug 는 유지한다.
- 검증: label trim 1 ~ 100자. href 500자 이하이고 `https:` 또는 `mailto:`(about 만). 구역마다 최대 30개. 빈 배열 허용.
- 기존 `GET /api/blog/tools` 는 모양 그대로 두고 `section = 'tools'` 만 준다(운영 중인 bblog 가 쓴다).
- SSR 어드민 `/admin/blog/tools` 는 section 선택과 표시를 더하고, 순서 이동은 같은 section 안에서만 한다.

## 5. bblog

- 경로 `/settings`(관리자 전용, 비관리자 404, noindex). 헤더 아바타 메뉴(admin)에 `사이트 설정`.
- 조회는 `getSiteLinks()`(쿠키 없는 공개 캐시, 태그 `site-links`, 실패하면 빈 목록), 관리자 조회는 쿠키를 싣는 no-store.
- 저장은 Server Action 하나. 성공하면 `site-links` 태그를 무효화한다.
