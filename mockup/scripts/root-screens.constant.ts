import type { MockScreenKey } from '../lib/mock/mock-screens.constant'
import type { MockViewer } from '../lib/mock/variant.constant'

export const ROOT_SCREEN_SCENARIOS = ['default', 'empty', 'error'] as const

export type RootScreenScenario = (typeof ROOT_SCREEN_SCENARIOS)[number]

export type RootScreenEntry = {
    id: number
    screen: Exclude<MockScreenKey, 'mockup'>
    variant: string
    url: string
    viewer: MockViewer
    expectedStatus: 200 | 404 | 500
    scenario: RootScreenScenario
    hasSteps: boolean
    description: string
}

type RootScreenSeed = Pick<RootScreenEntry, 'id' | 'screen' | 'variant' | 'url' | 'viewer' | 'description'> &
    Partial<Pick<RootScreenEntry, 'expectedStatus' | 'scenario' | 'hasSteps'>>

const ERROR_STATUS = 500

const toEntry = (seed: RootScreenSeed): RootScreenEntry => ({ expectedStatus: 200, scenario: 'default', hasSteps: true, ...seed })

const EMPTY_SETUP = '목 API /__mock/reset?dataset=empty 뒤에'
const errorSetup = (path: string) =>
    `목 API /__mock/fail?path=${path}&status=500&times=0 뒤에(dev 서버 기준, next start 의 ISR 화면은 캐시된 판이 나옴)`

const ROOT_SCREEN_SEEDS: readonly RootScreenSeed[] = [
    { id: 2, screen: 'home', variant: 'guest', url: '/', viewer: 'guest', description: '홈 기본' },
    { id: 3, screen: 'home', variant: 'user', url: '/', viewer: 'user', description: '헤더 아바타 메뉴' },
    { id: 4, screen: 'home', variant: 'admin', url: '/', viewer: 'admin', description: '헤더 글쓰기 셀, 아바타 메뉴 상태별 개수' },
    { id: 5, screen: 'home', variant: 'guest-empty', url: '/', viewer: 'guest', scenario: 'empty', description: `${EMPTY_SETUP} 글 0편` },
    {
        id: 6,
        screen: 'home',
        variant: 'admin-empty',
        url: '/',
        viewer: 'admin',
        scenario: 'empty',
        description: `${EMPTY_SETUP} 빈 상태 + 첫 글 쓰기`,
    },
    {
        id: 8,
        screen: 'home',
        variant: 'guest-error',
        url: '/',
        viewer: 'guest',
        scenario: 'error',
        expectedStatus: ERROR_STATUS,
        description: `${errorSetup('/api/blog/posts')} 라우트 오류`,
    },
    { id: 9, screen: 'article-list', variant: 'guest', url: '/article', viewer: 'guest', description: '목록 1쪽' },
    { id: 10, screen: 'article-list', variant: 'admin', url: '/article', viewer: 'admin', description: '페이지 바 상태 메뉴' },
    { id: 11, screen: 'article-list', variant: 'category', url: '/article?categoryId=2', viewer: 'guest', description: '카테고리 필터' },
    { id: 12, screen: 'article-list', variant: 'tags', url: '/article?tagIds=3,7', viewer: 'guest', description: '다중 태그' },
    { id: 13, screen: 'article-list', variant: 'keyword', url: '/article?keyword=캐시', viewer: 'guest', description: '검색' },
    {
        id: 14,
        screen: 'article-list',
        variant: 'combined',
        url: '/article?categoryId=2&tagIds=3&keyword=revalidate',
        viewer: 'guest',
        description: '조건 3개 + 활성 조건 줄',
    },
    { id: 15, screen: 'article-list', variant: 'notice', url: '/article?notice=true', viewer: 'guest', description: '공지만' },
    { id: 16, screen: 'article-list', variant: 'last-page', url: '/article?page=2', viewer: 'guest', description: '마지막 쪽' },
    { id: 17, screen: 'article-list', variant: 'admin-draft', url: '/article?status=draft', viewer: 'admin', description: '초안 목록(43 · 44 · 47)' },
    { id: 18, screen: 'article-list', variant: 'admin-hidden', url: '/article?status=hidden', viewer: 'admin', description: '숨김 목록(45)' },
    { id: 19, screen: 'article-list', variant: 'no-result', url: '/article?keyword=양자컴퓨터', viewer: 'guest', description: '조건 결과 없음' },
    {
        id: 20,
        screen: 'article-list',
        variant: 'guest-empty',
        url: '/article',
        viewer: 'guest',
        scenario: 'empty',
        description: `${EMPTY_SETUP} 글 0편`,
    },
    {
        id: 22,
        screen: 'article-list',
        variant: 'guest-error',
        url: '/article',
        viewer: 'guest',
        scenario: 'error',
        expectedStatus: ERROR_STATUS,
        description: `${errorSetup('/api/blog/posts')} 라우트 오류`,
    },
    { id: 23, screen: 'article-detail', variant: 'guest', url: '/article/41', viewer: 'guest', description: '긴 글 + 로그인 안내' },
    { id: 24, screen: 'article-detail', variant: 'user', url: '/article/41', viewer: 'user', description: '본인 댓글(비밀 포함) 수정 · 삭제' },
    { id: 25, screen: 'article-detail', variant: 'admin', url: '/article/41', viewer: 'admin', description: '관리 칸, 댓글 관리, 비밀 원문' },
    { id: 26, screen: 'article-detail', variant: 'notice', url: '/article/40', viewer: 'guest', description: '공지 글' },
    { id: 27, screen: 'article-detail', variant: 'comments-closed', url: '/article/38', viewer: 'user', description: '댓글 닫힌 글' },
    { id: 28, screen: 'article-detail', variant: 'short', url: '/article/36', viewer: 'guest', description: '헤딩 없는 짧은 글' },
    { id: 29, screen: 'article-detail', variant: 'first', url: '/article/1', viewer: 'guest', description: '첫 글(이전 없음)' },
    {
        id: 30,
        screen: 'article-detail',
        variant: 'latest',
        url: '/article/42',
        viewer: 'guest',
        description: '최신 공개 글(다음 없음, 시계를 옮기면 46 이 다음이 됨)',
    },
    {
        id: 31,
        screen: 'article-detail',
        variant: 'admin-draft',
        url: '/preview/43',
        viewer: 'admin',
        hasSteps: false,
        description: '초안 미리보기 + 상태 알림',
    },
    {
        id: 32,
        screen: 'article-detail',
        variant: 'admin-hidden',
        url: '/preview/45',
        viewer: 'admin',
        hasSteps: false,
        description: '숨김 미리보기 + 상태 알림',
    },
    {
        id: 33,
        screen: 'article-detail',
        variant: 'draft-guest-404',
        url: '/article/43',
        viewer: 'guest',
        expectedStatus: 404,
        description: '초안은 손님에게 404',
    },
    {
        id: 38,
        screen: 'article-detail',
        variant: 'guest-error',
        url: '/article/41',
        viewer: 'guest',
        scenario: 'error',
        expectedStatus: ERROR_STATUS,
        description: `${errorSetup('/api/blog/posts/41')} 라우트 오류`,
    },
    { id: 39, screen: 'article-detail', variant: 'missing-404', url: '/article/9999', viewer: 'guest', expectedStatus: 404, description: '없는 글' },
    { id: 40, screen: 'log', variant: 'guest', url: '/log', viewer: 'guest', description: '로그 1쪽' },
    { id: 41, screen: 'log', variant: 'user', url: '/log', viewer: 'user', description: '일반 사용자(손님과 같음)' },
    { id: 42, screen: 'log', variant: 'admin', url: '/log', viewer: 'admin', description: '작성 폼 + 삭제' },
    { id: 43, screen: 'log', variant: 'guest-empty', url: '/log', viewer: 'guest', scenario: 'empty', description: `${EMPTY_SETUP} 로그 0개` },
    {
        id: 44,
        screen: 'log',
        variant: 'admin-empty',
        url: '/log',
        viewer: 'admin',
        scenario: 'empty',
        description: `${EMPTY_SETUP} 로그 0개 + 작성 폼`,
    },
    {
        id: 46,
        screen: 'log',
        variant: 'guest-error',
        url: '/log',
        viewer: 'guest',
        scenario: 'error',
        expectedStatus: ERROR_STATUS,
        description: `${errorSetup('/api/blog/messages/user/*')} 라우트 오류`,
    },
    { id: 50, screen: 'write', variant: 'admin', url: '/write', viewer: 'admin', description: '새 글(빈 폼)' },
    { id: 55, screen: 'write', variant: 'user-404', url: '/write', viewer: 'user', expectedStatus: 404, description: 'admin 이 아니면 404' },
    { id: 56, screen: 'edit', variant: 'admin-published', url: '/edit/41', viewer: 'admin', description: '공개 글 + 작업본(41)' },
    { id: 57, screen: 'edit', variant: 'admin-draft', url: '/edit/43', viewer: 'admin', description: '초안 편집' },
    {
        id: 59,
        screen: 'edit',
        variant: 'admin-error',
        url: '/edit/41',
        viewer: 'admin',
        scenario: 'error',
        expectedStatus: ERROR_STATUS,
        description: `${errorSetup('/api/blog/admin/posts/41')} 불러오기 실패`,
    },
    { id: 60, screen: 'edit', variant: 'missing-404', url: '/edit/9999', viewer: 'admin', expectedStatus: 404, description: '없는 글' },
    { id: 61, screen: 'edit', variant: 'guest-404', url: '/edit/41', viewer: 'guest', expectedStatus: 404, description: 'admin 이 아니면 404' },
    { id: 62, screen: 'login', variant: 'guest', url: '/login', viewer: 'guest', description: '로그인' },
    { id: 63, screen: 'login', variant: 'guest-next', url: '/login?next=/article/41', viewer: 'guest', description: '돌아갈 곳이 있는 로그인' },
    { id: 64, screen: 'login', variant: 'user', url: '/login', viewer: 'user', description: '이미 로그인됨' },
    { id: 66, screen: 'not-found', variant: 'guest', url: '/does-not-exist', viewer: 'guest', expectedStatus: 404, description: '없는 주소' },
    {
        id: 69,
        screen: 'article-list',
        variant: 'admin-scheduled',
        url: '/article?status=scheduled',
        viewer: 'admin',
        description: '루트 전용: 예약 목록(46)',
    },
    {
        id: 70,
        screen: 'article-list',
        variant: 'admin-revising',
        url: '/article?status=revising',
        viewer: 'admin',
        description: '루트 전용: 작업본 목록(41 · 39)',
    },
    { id: 71, screen: 'article-list', variant: 'admin-public', url: '/article?status=public', viewer: 'admin', description: '루트 전용: 공개 목록' },
    {
        id: 72,
        screen: 'article-detail',
        variant: 'preview-scheduled',
        url: '/preview/46',
        viewer: 'admin',
        description: '루트 전용: 예약 글 미리보기',
    },
    { id: 73, screen: 'article-detail', variant: 'preview-revising', url: '/preview/41', viewer: 'admin', description: '루트 전용: 작업본 미리보기' },
    {
        id: 74,
        screen: 'article-detail',
        variant: 'scheduled-guest-404',
        url: '/article/46',
        viewer: 'guest',
        expectedStatus: 404,
        description: '루트 전용: 예약 글은 공개 시각 전 404',
    },
    {
        id: 75,
        screen: 'article-detail',
        variant: 'preview-guest-404',
        url: '/preview/43',
        viewer: 'guest',
        expectedStatus: 404,
        description: '루트 전용: 미리보기는 admin 만',
    },
    { id: 76, screen: 'log', variant: 'page-2', url: '/log/page/2', viewer: 'guest', description: '루트 전용: 로그 2쪽' },
    {
        id: 77,
        screen: 'log',
        variant: 'page-missing-404',
        url: '/log/page/99',
        viewer: 'guest',
        expectedStatus: 404,
        description: '루트 전용: 없는 쪽',
    },
    { id: 78, screen: 'edit', variant: 'admin-scheduled', url: '/edit/46', viewer: 'admin', description: '루트 전용: 예약 글 편집' },
    { id: 79, screen: 'edit', variant: 'admin-uncategorized', url: '/edit/47', viewer: 'admin', description: '루트 전용: 카테고리 없는 초안' },
    { id: 80, screen: 'edit', variant: 'admin-stale', url: '/edit/39', viewer: 'admin', description: '루트 전용: 오래된 작업본 안내' },
    { id: 81, screen: 'write', variant: 'guest-404', url: '/write', viewer: 'guest', expectedStatus: 404, description: '루트 전용: 손님 404' },
    { id: 82, screen: 'settings', variant: 'admin', url: '/settings', viewer: 'admin', description: '루트 전용: 사이트 설정(소개 · 도구 편집)' },
    {
        id: 83,
        screen: 'settings',
        variant: 'guest-404',
        url: '/settings',
        viewer: 'guest',
        expectedStatus: 404,
        description: '루트 전용: 사이트 설정은 admin 만',
    },
]

export const ROOT_SCREENS = ROOT_SCREEN_SEEDS.map(toEntry)
