export type LogInfoItem = { id: string; label: string; value: string; href?: string; isMono?: boolean }

export type LogProfile = {
    name: string
    avatarSrc: string
    bannerSrc: string
    bio: string
    bioLang: 'ja'
    infoItems: LogInfoItem[]
}
