import { BriefcaseIcon, CalendarIcon, Link2Icon, MapPinIcon } from 'lucide-react'
import type { LogProfile } from '@entities/log-profile.type'
import type { BlogOwner } from '@entities/owner.type'
import { OWNER_USER_ID } from '@lib/constants'
import { createAvatarImageSrc } from '@lib/image/create-avatar-image-src'
import { AVATAR_IMAGE_SIZE } from '@lib/image/image-sizes.constant'
import ownerProfileImage from '@lib/images/profile.jpeg'
import logProfileImage from '@lib/images/seyanaprofile.png'

export const BLOG_NAME = 'Hyunseok Blog'
export const BLOG_TAGLINE = '잡식성 개발자'
export const BLOG_DESCRIPTION = 'Frontend Engineer Blog - Next.js, React, TypeScript'
export const BRAND_LABEL = 'HYUNSEOK'

export const OWNER_GITHUB_URL = 'https://github.com/B-HS'

export const BLOG_OWNER = {
    userId: OWNER_USER_ID,
    name: 'Hyunseok Byun',
    handle: '@B-HS',
    roleLabel: 'Frontend Developer',
    bio: BLOG_TAGLINE,
    avatarSrc: createAvatarImageSrc(ownerProfileImage, AVATAR_IMAGE_SIZE.OWNER_CARD),
} satisfies BlogOwner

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
