# 프로필의 DB 이전과 설정 화면 통합 저장 (2026-12-17)

`01-plan-and-contract.md` 에 이어지는 계약이다. 다른 점만 적는다.

## 1. 범위

- 옮기는 것: 이름, 핸들, 직함, 한 줄 소개, 로그 상단의 문구 · 시작일 · 위치.
- 옮기지 않는 것: 블로그 이름 · 설명 · 헤더 브랜드 글자(`BLOG_NAME`, `BLOG_DESCRIPTION`, `BRAND_LABEL`), 프로필 사진 두 장.
- 직함은 하나다. OwnerCard · OG 카드 · 로그 상단이 같은 값을 쓴다.

## 2. DB (b-hub)

새 테이블 `site_profile`. 행은 `id = 1` 하나뿐이다. 추가형 변경이다.

| 컬럼 | 형식 | 시드 값 |
| --- | --- | --- |
| `id` | int PK(자동 증가 아님) | 1 |
| `name` | varchar(100) NOT NULL | Hyunseok Byun |
| `handle` | varchar(50) NOT NULL | @B-HS |
| `role_label` | varchar(100) NOT NULL | Frontend Developer |
| `tagline` | varchar(200) NOT NULL | 잡식성 개발자 |
| `log_bio` | varchar(200) NOT NULL | テッテレー |
| `started_on` | date NULL(문자열 모드) | 2023-04-01 |
| `location` | varchar(100) NOT NULL | South Korea @ Seoul |
| `created_at` · `updated_at` | datetime NOT NULL | 실행 시각 |

시드 `scripts/seed-site-profile.ts`(`--dry-run`, 행이 있으면 건드리지 않음). 반영 순서: `db:push` -> 시드 -> b-hub 배포 -> bblog 배포.

## 3. API

```ts
type SiteProfile = {
  name: string; handle: string; roleLabel: string; tagline: string
  logBio: string; startedOn: string | null /* YYYY-MM-DD */; location: string
}

GET /api/blog/site-settings         (공개)  -> { profile: SiteProfile | null; about: SiteLink[]; tools: SiteLink[] }
GET /api/blog/admin/site-settings   (admin) -> { version: string; profile: SiteProfile | null; about: AdminSiteLink[]; tools: AdminSiteLink[] }
PUT /api/blog/admin/site-settings   (admin)
    요청 { version: string; profile: SiteProfile; about: SiteLinkInput[]; tools: SiteLinkInput[] }
    응답 GET 과 같은 모양
```

- 한 트랜잭션에서 `site_profile` 행, `site_tools` 모든 행 순서로 `FOR UPDATE` 로 읽고, `version`(프로필 값 + 링크 행 전체의 해시)이 다르면 409 `BLOG_SITE_LINK_CONFLICT`. 하나라도 실패하면 아무것도 쓰지 않는다. 프로필 행이 없으면 저장할 때 만든다. 값이 같으면 프로필의 `updated_at` 을 올리지 않는다.
- 링크 규칙은 01 문서 4절 그대로이고 같은 서비스 함수를 쓴다.
- 검증(trim 뒤): name 1 ~ 100, handle 1 ~ 50, roleLabel 1 ~ 100, tagline 1 ~ 200, logBio 0 ~ 200, location 0 ~ 100, startedOn 은 실제 날짜인 `YYYY-MM-DD` 또는 null. 줄바꿈과 제어 문자는 거절한다.
- 01 의 `/site-links` · `/admin/site-links` · `/tools` 는 모양 그대로 유지한다(운영 중인 bblog 가 쓴다).

## 4. bblog

- 공개 조회는 `getSiteSettings()` 하나(쿠키 없음, 태그 `site-settings`). 실패하거나 `profile` 이 null 이면 프로필은 코드의 기본값(위 시드 값과 같은 상수 하나), 링크는 빈 목록.
- `/settings` 맨 위에 `프로필` 구역을 더하고 저장은 한 번에 한다. 저장하면 `site-settings` 태그를 무효화한다.
- 로그 상단 정보: 직함, 시작(있을 때만, `YYYY.MM.DD`), GitHub(소개 링크 중 아이콘이 `github` 인 첫 항목. 없으면 그 칸을 뺀다), 위치(있을 때만). `logBio` 가 비면 그 줄을 그리지 않는다. `lang='ja'` 는 가나가 들어 있을 때만 붙인다.
- 사이트 OG 이미지도 같은 값을 쓴다. 정적 이미지 대신 300초 ISR 로 하고, 주소의 버전은 프로필과 GitHub 주소에서 만든 짧은 해시로 바꿔 SNS 캐시가 새 이미지를 받게 한다.
- 루트 메타(authors · creator · publisher)와 JSON-LD `Person` 도 DB 값을 쓴다. ISR 라우트에 쿠키 조회를 섞지 않는다.

## 5. 홈 최근 로그 개수

왼쪽 열이 오른쪽 카드 격자보다 짧아 아래가 빈다(운영 1440 폭에서 약 320px). 로그 기본 5개에서, 공지(최대 3)와 주제(기준 7)가 모자란 만큼 로그를 더 보이되 최대 10개로 하고, 두 열이 나란히 서지 않는 폭(xl 미만)에서는 5개를 유지한다. 1920 ~ 2559 폭처럼 오른쪽 격자가 낮은 구간은 덜 보인다. 늘린 로그 때문에 오른쪽 카드 아래가 비면 안 된다.
