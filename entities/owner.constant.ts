import { BriefcaseIcon, CalendarIcon, Link2Icon, MailIcon, MapPinIcon, PaperclipIcon, ScrollTextIcon } from 'lucide-react'
import { GithubIcon } from '@entities/github-icon'
import type { LogProfile } from '@entities/log-profile.type'
import type { BlogOwner, ExternalLinkItem } from '@entities/owner.type'
import { OWNER_USER_ID } from '@lib/constants'
import { createAvatarImageSrc } from '@lib/image/create-avatar-image-src'
import { AVATAR_IMAGE_SIZE } from '@lib/image/image-sizes.constant'
import ownerProfileImage from '@lib/images/profile.jpeg'
import logProfileImage from '@lib/images/seyanaprofile.png'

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

export const BLOG_OWNER = {
    userId: OWNER_USER_ID,
    name: 'Hyunseok Byun',
    handle: '@B-HS',
    roleLabel: 'Frontend Developer',
    bio: BLOG_TAGLINE,
    avatarSrc: createAvatarImageSrc(ownerProfileImage, AVATAR_IMAGE_SIZE.OWNER_CARD),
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
    avatarSrc: createAvatarImageSrc(logProfileImage, AVATAR_IMAGE_SIZE.LOG_PROFILE),
    bio: 'テッテレー',
    bioLang: 'ja',
    infoItems: [
        { id: 'role', label: '직함', value: 'Frontend Developer' },
        { id: 'started', label: '시작', value: '2023.04.01', isMono: true },
        { id: 'github', label: 'GitHub', value: 'https://github.com/B-HS', href: 'https://github.com/B-HS' },
        { id: 'location', label: '위치', value: 'South Korea @ Seoul' },
    ],
} satisfies LogProfile
