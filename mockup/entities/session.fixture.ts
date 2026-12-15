import type { Session, SessionUser } from '@entities/session.type'
import { BLOG_OWNER, FIXTURE_IMAGE, OWNER_EMAIL } from '@entities/owner.constant'
import type { MockViewer } from '@lib/mock/variant.constant'

export const VISITOR_USER = {
    id: 'u-visitor-1',
    name: '김하늘',
    email: 'haneul.kim@example.com',
    image: null,
    role: 'user',
} satisfies SessionUser

export const ADMIN_USER = {
    id: BLOG_OWNER.userId,
    name: BLOG_OWNER.name,
    email: OWNER_EMAIL,
    image: FIXTURE_IMAGE.OWNER_AVATAR,
    role: 'admin',
} satisfies SessionUser

export const SESSION_BY_VIEWER = {
    guest: null,
    user: { user: VISITOR_USER },
    admin: { user: ADMIN_USER },
} as const satisfies Record<MockViewer, Session>
