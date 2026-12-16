import type { FC, ReactNode } from 'react'
import { OG_THEME } from '@features/og/og-theme.constant'

type OgFactProps = {
    label: string
    children: ReactNode
    width?: number
    isFirst?: boolean
    isSans?: boolean
}

export const OgFact: FC<OgFactProps> = ({ label, children, width, isFirst = false, isSans = false }) => (
    <div
        style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: OG_THEME.FACT_GAP,
            ...(width === undefined ? { flexGrow: 1, flexShrink: 1, flexBasis: 0 } : { width, flexShrink: 0 }),
            minWidth: 0,
            paddingLeft: isFirst ? OG_THEME.INSET_X : OG_THEME.FACT_PADDING_X,
            paddingRight: OG_THEME.FACT_PADDING_X,
            backgroundColor: OG_THEME.COLOR.SURFACE,
        }}>
        <div
            style={{
                fontFamily: OG_THEME.FONT_FAMILY.MONO,
                fontSize: OG_THEME.FACT_LABEL_FONT_SIZE,
                letterSpacing: OG_THEME.EYEBROW_LETTER_SPACING,
                textTransform: 'uppercase',
                color: OG_THEME.COLOR.MUTED_FOREGROUND,
            }}>
            {label}
        </div>
        <div
            style={{
                display: 'flex',
                alignItems: 'center',
                height: OG_THEME.FACT_VALUE_HEIGHT,
                gap: OG_THEME.TAG_GAP,
                fontFamily: isSans ? OG_THEME.FONT_FAMILY.SANS : OG_THEME.FONT_FAMILY.MONO,
                fontSize: OG_THEME.FACT_VALUE_FONT_SIZE,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
            }}>
            {children}
        </div>
    </div>
)
