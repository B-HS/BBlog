import {
    BoxIcon,
    BriefcaseIcon,
    CalendarIcon,
    CloverIcon,
    FileTextIcon,
    FlameIcon,
    ImageIcon,
    Link2Icon,
    MailIcon,
    MapPinIcon,
    PaperclipIcon,
    ScrollTextIcon,
} from 'lucide-react'
import { GithubIcon } from '@entities/github-icon'
import type { LogProfile } from '@entities/log-profile.type'
import type { BlogOwner, ExternalLinkItem } from '@entities/owner.type'
import { OWNER_USER_ID } from '@lib/constants'

export const FIXTURE_IMAGE = {
    OWNER_AVATAR: '/fixtures/profile.jpeg',
    LOG_AVATAR: '/fixtures/seyanaprofile.png',
    LOG_BANNER: '/fixtures/banner.jpeg',
} as const

export const BLOG_NAME = 'Hyunseok Blog'
export const BLOG_TAGLINE = '잡식성 개발자'
export const BLOG_DESCRIPTION = 'Frontend Engineer Blog - Next.js, React, TypeScript'
export const BRAND_LABEL = 'HYUNSEOK'
export const OWNER_EMAIL = 'hs@gumyo.net'

export const INFORMATION_LINKS = [
    { id: 'github', label: '깃허브', href: 'https://github.com/B-HS', icon: GithubIcon, isExternal: true },
    { id: 'resume', label: '이력서', href: 'https://resume.gumyo.net', icon: ScrollTextIcon, isExternal: true },
    { id: 'portfolio', label: '포트폴리오', href: 'https://pf.hyns.dev', icon: PaperclipIcon, isExternal: true },
] as const satisfies readonly ExternalLinkItem[]

export const EMAIL_LINK = {
    id: 'email',
    label: '이메일',
    href: `mailto:${OWNER_EMAIL}`,
    icon: MailIcon,
    isExternal: false,
} as const satisfies ExternalLinkItem

export const TOOL_LINKS = [
    { id: 'storage', label: '스토리지', href: 'https://storage.gumyo.net', icon: BoxIcon, isExternal: true },
    { id: 'mail', label: '개인 메일함', href: 'https://mail.gumyo.net', icon: MailIcon, isExternal: true },
    { id: 'deal', label: '핫딜 모음', href: 'https://deal.gumyo.net', icon: FlameIcon, isExternal: true },
    { id: 'calendar', label: 'CalDAV 캘린더', href: 'https://calendar.gumyo.net', icon: CalendarIcon, isExternal: true },
    { id: 'luck', label: '로또 번호 확인기', href: 'https://luck.gumyo.net', icon: CloverIcon, isExternal: true },
    { id: 'badge', label: '뱃지 생성기', href: 'https://badge.hyns.dev', icon: ImageIcon, isExternal: true },
    { id: 'rirekisyo', label: '일본어 이력서/경력기술서 생성기', href: 'https://rirekisyo.gumyo.net', icon: FileTextIcon, isExternal: true },
] as const satisfies readonly ExternalLinkItem[]

export const BLOG_OWNER = {
    userId: OWNER_USER_ID,
    name: 'Hyunseok Byun',
    handle: '@B-HS',
    roleLabel: 'Frontend Developer',
    bio: BLOG_TAGLINE,
    avatarSrc: FIXTURE_IMAGE.OWNER_AVATAR,
    links: [...INFORMATION_LINKS, EMAIL_LINK],
} satisfies BlogOwner

export const LOG_FIRST_ENTRY_AT = '2023-04-01T03:00:00.000Z'

export const LOG_INFO_ICON = {
    role: BriefcaseIcon,
    started: CalendarIcon,
    github: Link2Icon,
    location: MapPinIcon,
} as const

export const LOG_PROFILE = {
    name: BLOG_OWNER.name,
    avatarSrc: FIXTURE_IMAGE.LOG_AVATAR,
    bannerSrc: FIXTURE_IMAGE.LOG_BANNER,
    bio: 'テッテレー',
    bioLang: 'ja',
    infoItems: [
        { id: 'role', label: '직함', value: 'Frontend Developer' },
        { id: 'started', label: '시작', value: '2023.04.01', isMono: true },
        { id: 'github', label: 'GitHub', value: 'https://github.com/B-HS', href: 'https://github.com/B-HS' },
        { id: 'location', label: '위치', value: 'South Korea @ Seoul' },
    ],
} satisfies LogProfile
