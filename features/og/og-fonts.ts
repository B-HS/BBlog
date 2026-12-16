import 'server-only'
import type { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { OG_THEME } from '@features/og/og-theme.constant'

type OgImageResponseOptions = NonNullable<ConstructorParameters<typeof ImageResponse>[1]>

const OG_FONT_DIRECTORY = join(process.cwd(), 'assets/og')
const OG_FALLBACK_FONT_PATH = join(process.cwd(), 'node_modules/pretendard/dist/web/static/woff/Pretendard-SemiBold.woff')
const MISSING_FILE_ERROR_CODE = 'ENOENT'

const readOptionalFont = async (path: string) => {
    try {
        return await readFile(path)
    } catch (error) {
        if (error instanceof Error && 'code' in error && error.code === MISSING_FILE_ERROR_CODE) return null
        throw error
    }
}

const [pretendardSemiBold, jetBrainsMonoSemiBold, pretendardFullSemiBold] = await Promise.all([
    readFile(join(OG_FONT_DIRECTORY, 'Pretendard-SemiBold.subset.woff')),
    readFile(join(OG_FONT_DIRECTORY, 'jetbrains-mono-latin-600-normal.woff')),
    readOptionalFont(OG_FALLBACK_FONT_PATH),
])

export const OG_FONTS = [
    { name: OG_THEME.FONT_FAMILY.SANS, data: pretendardSemiBold, weight: OG_THEME.FONT_WEIGHT, style: 'normal' },
    { name: OG_THEME.FONT_FAMILY.MONO, data: jetBrainsMonoSemiBold, weight: OG_THEME.FONT_WEIGHT, style: 'normal' },
    ...(pretendardFullSemiBold
        ? [{ name: OG_THEME.FONT_FAMILY.SANS_FALLBACK, data: pretendardFullSemiBold, weight: OG_THEME.FONT_WEIGHT, style: 'normal' } as const]
        : []),
] satisfies OgImageResponseOptions['fonts']
