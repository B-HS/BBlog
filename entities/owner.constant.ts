import { BriefcaseIcon, CalendarIcon, Link2Icon, MapPinIcon } from 'lucide-react'
import type { SiteProfile } from '@entities/site-settings.schema'
import { createAvatarImageSrc } from '@lib/image/create-avatar-image-src'
import { AVATAR_IMAGE_SIZE } from '@lib/image/image-sizes.constant'
import ownerProfileImage from '@lib/images/profile.jpeg'
import logProfileImage from '@lib/images/seyanaprofile.png'

export const BLOG_NAME = 'Hyunseok Blog'
export const BLOG_DESCRIPTION = 'Frontend Engineer Blog - Next.js, React, TypeScript'
export const BRAND_LABEL = 'HYUNSEOK'

export const DEFAULT_SITE_PROFILE = {
    name: 'Hyunseok Byun',
    handle: '@B-HS',
    roleLabel: 'Frontend Developer',
    tagline: '잡식성 개발자',
    logBio: 'テッテレー',
    startedOn: '2023-04-01',
    location: 'South Korea @ Seoul',
} satisfies SiteProfile

export const OWNER_AVATAR_SRC = createAvatarImageSrc(ownerProfileImage, AVATAR_IMAGE_SIZE.OWNER_CARD)

export const LOG_AVATAR_SRC = createAvatarImageSrc(logProfileImage, AVATAR_IMAGE_SIZE.LOG_PROFILE)

export const LOG_INFO_ICON = {
    role: BriefcaseIcon,
    started: CalendarIcon,
    github: Link2Icon,
    location: MapPinIcon,
} as const
