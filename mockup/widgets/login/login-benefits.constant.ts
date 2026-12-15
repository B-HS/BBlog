export const LOGIN_BENEFITS = [
    { id: 'write', title: '댓글 작성', description: '글마다 달린 댓글 영역에서 의견을 남길 수 있습니다.' },
    { id: 'secret', title: '비밀 댓글', description: '작성자 본인과 블로그 주인만 읽을 수 있습니다.' },
    { id: 'manage', title: '내 댓글 수정 · 삭제', description: '쓴 댓글은 언제든 고치거나 지울 수 있습니다.' },
] as const

export const LOGIN_FACTS = [
    { id: 'provider', label: 'PROVIDER', value: 'GitHub' },
    { id: 'visible', label: 'VISIBLE', value: '이름 · 이미지' },
    { id: 'email', label: 'EMAIL', value: '표시 안 함' },
] as const

export const LOGIN_INTRO_TEXT = 'Next.js, React, TypeScript 를 중심으로 프런트엔드 개발 기록을 남기는 블로그입니다.'
